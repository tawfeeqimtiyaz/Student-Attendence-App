"""Assignment-review graph (LangGraph) — evaluates a submission against course materials.

    START → check ─┬─ empty ──────────────────────────────→ END
                   └─ plan → retrieve → evaluate → finalize → END
"""

from __future__ import annotations

from typing import Literal, TypedDict

from langchain_core.messages import HumanMessage, SystemMessage
from langgraph.graph import END, START, StateGraph
from pydantic import BaseModel, Field

from .. import prompts
from ..llm_utils import structured
from ..providers import Providers
from ..vectorstore import KnowledgeStore, RetrievedChunk
from .common import format_context, to_sources

MIN_SUBMISSION_CHARS = 40
MAX_SUBMISSION_CHARS = 24_000


class ConceptPlan(BaseModel):
    concepts: list[str] = Field(default_factory=list, description="Key concepts a strong answer must show")


class ConceptCoverage(BaseModel):
    concept: str
    covered: bool
    note: str = ""


class ReviewResult(BaseModel):
    suggested_marks: float = Field(description="Suggested marks between 0 and the maximum")
    verdict: Literal["APPROVE", "REVISE", "REJECT"]
    summary: str = Field(description="2–4 sentence overall assessment")
    strengths: list[str] = Field(default_factory=list)
    improvements: list[str] = Field(default_factory=list)
    concept_coverage: list[ConceptCoverage] = Field(default_factory=list)
    integrity_flags: list[str] = Field(default_factory=list)


class ReviewState(TypedDict, total=False):
    course_id: str
    course_name: str
    module_title: str | None
    assignment_title: str
    assignment_description: str
    instructions: str | None
    max_marks: int
    submission_text: str
    concepts: list[str]
    documents: list[RetrievedChunk]
    review: dict


def build_review_graph(providers: Providers, store: KnowledgeStore):
    def check(state: ReviewState) -> ReviewState:
        return {"submission_text": (state.get("submission_text") or "").strip()[:MAX_SUBMISSION_CHARS]}

    def route_after_check(state: ReviewState) -> str:
        return "plan" if len(state["submission_text"]) >= MIN_SUBMISSION_CHARS else "empty"

    def empty(state: ReviewState) -> ReviewState:
        return {
            "documents": [],
            "review": ReviewResult(
                suggested_marks=0,
                verdict="REVISE",
                summary="The submission has little or no readable content, so it cannot be evaluated. "
                "If a file was attached, it may be a scanned image or an unsupported format.",
                improvements=["Submit the full answer as text or as a text-based PDF/DOCX."],
                integrity_flags=["Submission is empty or unreadable"],
            ).model_dump(),
        }

    def plan(state: ReviewState) -> ReviewState:
        result = structured(
            providers.fast_llm,
            ConceptPlan,
            [
                SystemMessage(content=prompts.REVIEW_PLAN_SYSTEM.format(course=state["course_name"])),
                HumanMessage(content=f"Assignment: {state['assignment_title']}\n{state['assignment_description']}\n{state.get('instructions') or ''}"),
            ],
            default=ConceptPlan(concepts=[state["assignment_title"]]),
        )
        concepts = [c.strip() for c in result.concepts if c.strip()][:6] or [state["assignment_title"]]
        return {"concepts": concepts}

    def retrieve(state: ReviewState) -> ReviewState:
        seen: dict[str, RetrievedChunk] = {}
        for concept in state["concepts"]:
            for hit in store.search(concept, course_id=state["course_id"], k=3):
                seen.setdefault(hit.id, hit)
        return {"documents": list(seen.values())[:10]}

    def evaluate(state: ReviewState) -> ReviewState:
        instructions = f"Instructions: {state['instructions']}" if state.get("instructions") else ""
        module = f" — {state['module_title']}" if state.get("module_title") else ""
        system = prompts.REVIEW_SYSTEM.format(
            course=state["course_name"],
            module=module,
            title=state["assignment_title"],
            description=state["assignment_description"],
            instructions=instructions,
            max_marks=state["max_marks"],
            context=format_context(state.get("documents") or [], max_chars=900),
        )
        result = structured(
            providers.llm,
            ReviewResult,
            [SystemMessage(content=system), HumanMessage(content=f"Student submission:\n\"\"\"\n{state['submission_text']}\n\"\"\"")],
        )
        return {"review": result.model_dump()}

    def finalize(state: ReviewState) -> ReviewState:
        review = dict(state["review"])
        max_marks = float(state["max_marks"])
        marks = min(max(float(review.get("suggested_marks", 0)), 0.0), max_marks)
        review["suggested_marks"] = round(marks * 2) / 2  # nearest half mark
        return {"review": review}

    graph = StateGraph(ReviewState)
    graph.add_node("check", check)
    graph.add_node("empty", empty)
    graph.add_node("plan", plan)
    graph.add_node("retrieve", retrieve)
    graph.add_node("evaluate", evaluate)
    graph.add_node("finalize", finalize)

    graph.add_edge(START, "check")
    graph.add_conditional_edges("check", route_after_check, ["plan", "empty"])
    graph.add_edge("plan", "retrieve")
    graph.add_edge("retrieve", "evaluate")
    graph.add_edge("evaluate", "finalize")
    graph.add_edge("finalize", END)
    graph.add_edge("empty", END)
    return graph.compile()


def run_review(graph, payload: dict, model_name: str) -> dict:
    state: ReviewState = graph.invoke(payload)
    review = state["review"]
    return {
        **review,
        "max_marks": payload["max_marks"],
        "sources": to_sources(state.get("documents") or []),
        "extracted_chars": len(state.get("submission_text") or ""),
        "model": model_name,
    }
