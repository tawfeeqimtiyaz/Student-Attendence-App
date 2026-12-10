"""Study-assistant graph (LangGraph) — corrective, course-scoped RAG.

    START → analyze ─┬─ smalltalk ─────────────────────────────→ END
                     ├─ off_topic ─────────────────────────────→ END
                     └─ retrieve → grade ─┬─ generate ─────────→ END
                            ↑             ├─ broaden ─┐
                            └─────────────┼───────────┘   (once, drops the module filter)
                                          └─ no_context ───────→ END
"""

from __future__ import annotations

from typing import Literal, TypedDict

from langchain_core.messages import AIMessage, BaseMessage, HumanMessage, SystemMessage
from langgraph.graph import END, START, StateGraph
from pydantic import BaseModel, Field

from .. import prompts
from ..llm_utils import structured, text_of
from ..providers import Providers
from ..vectorstore import KnowledgeStore, RetrievedChunk
from .common import format_context, to_sources

MAX_BROADEN = 1


class QueryAnalysis(BaseModel):
    route: Literal["course", "smalltalk", "off_topic"] = Field(description="Type of the latest message")
    standalone_question: str = Field(description="Latest message rewritten as a self-contained search query")


class RelevanceGrade(BaseModel):
    relevant: list[int] = Field(default_factory=list, description="Numbers of the relevant excerpts")


class BroadQuery(BaseModel):
    query: str


class ChatState(TypedDict, total=False):
    # input
    question: str
    course_id: str
    course_code: str
    course_name: str
    module_id: str | None
    module_title: str | None
    section_ids: list[str] | None
    history: list[dict]
    # working
    route: str
    search_query: str
    attempts: int
    documents: list[RetrievedChunk]
    relevant: list[RetrievedChunk]
    # output
    answer: str
    grounded: bool


def _course(state: ChatState) -> str:
    return f"{state['course_code']} — {state['course_name']}"


def _module(state: ChatState) -> str:
    return f" (focus: {state['module_title']})" if state.get("module_title") else ""


def _history_messages(state: ChatState, turns: int = 6) -> list[BaseMessage]:
    out: list[BaseMessage] = []
    for m in (state.get("history") or [])[-turns:]:
        cls = HumanMessage if m.get("role") == "user" else AIMessage
        out.append(cls(content=str(m.get("content", ""))[:2000]))
    return out


def build_chat_graph(providers: Providers, store: KnowledgeStore, k: int = 6):
    def analyze(state: ChatState) -> ChatState:
        question = state["question"]
        history = "\n".join(f"{m['role']}: {str(m['content'])[:400]}" for m in (state.get("history") or [])[-4:])
        result = structured(
            providers.fast_llm,
            QueryAnalysis,
            [
                SystemMessage(content=prompts.ANALYZE_SYSTEM.format(course=_course(state))),
                HumanMessage(content=f"Chat history:\n{history or '(none)'}\n\nLatest message: {question}"),
            ],
            default=QueryAnalysis(route="course", standalone_question=question),
        )
        return {"route": result.route, "search_query": result.standalone_question.strip() or question, "attempts": 0}

    def retrieve(state: ChatState) -> ChatState:
        # After a broaden step the module filter is dropped to search the whole course.
        module_id = state.get("module_id") if state.get("attempts", 0) == 0 else None
        docs = store.search(
            state["search_query"],
            course_id=state["course_id"],
            module_id=module_id,
            section_ids=state.get("section_ids"),
            k=k,
        )
        return {"documents": docs}

    def grade(state: ChatState) -> ChatState:
        docs = state.get("documents") or []
        if not docs:
            return {"relevant": []}
        excerpts = format_context(docs, max_chars=500)
        result = structured(
            providers.fast_llm,
            RelevanceGrade,
            [
                SystemMessage(content=prompts.GRADE_SYSTEM),
                HumanMessage(content=f"Question: {state['search_query']}\n\nExcerpts:\n{excerpts}"),
            ],
            default=RelevanceGrade(relevant=list(range(1, min(4, len(docs)) + 1))),
        )
        keep = [docs[i - 1] for i in dict.fromkeys(result.relevant) if 1 <= i <= len(docs)]
        return {"relevant": keep}

    def broaden(state: ChatState) -> ChatState:
        result = structured(
            providers.fast_llm,
            BroadQuery,
            [
                SystemMessage(content=prompts.BROADEN_SYSTEM.format(course=_course(state))),
                HumanMessage(content=state["search_query"]),
            ],
            default=BroadQuery(query=state["question"]),
        )
        return {"search_query": result.query.strip() or state["question"], "attempts": state.get("attempts", 0) + 1}

    def generate(state: ChatState) -> ChatState:
        context = format_context(state["relevant"])
        messages = [
            SystemMessage(content=prompts.ANSWER_SYSTEM.format(course=_course(state), module=_module(state), context=context)),
            *_history_messages(state),
            HumanMessage(content=state["question"]),
        ]
        return {"answer": text_of(providers.llm.invoke(messages)).strip(), "grounded": True}

    def no_context(state: ChatState) -> ChatState:
        messages = [
            SystemMessage(content=prompts.NO_CONTEXT_SYSTEM.format(course=_course(state), module=_module(state))),
            *_history_messages(state, turns=4),
            HumanMessage(content=state["question"]),
        ]
        return {"answer": text_of(providers.llm.invoke(messages)).strip(), "grounded": False, "relevant": []}

    def smalltalk(state: ChatState) -> ChatState:
        messages = [
            SystemMessage(content=prompts.SMALLTALK_SYSTEM.format(course=_course(state))),
            HumanMessage(content=state["question"]),
        ]
        return {"answer": text_of(providers.fast_llm.invoke(messages)).strip(), "grounded": False, "relevant": []}

    def off_topic(state: ChatState) -> ChatState:
        return {"answer": prompts.OFF_TOPIC_REPLY.format(course=_course(state)), "grounded": False, "relevant": []}

    def after_analyze(state: ChatState) -> str:
        return {"smalltalk": "smalltalk", "off_topic": "off_topic"}.get(state["route"], "retrieve")

    def after_grade(state: ChatState) -> str:
        if state.get("relevant"):
            return "generate"
        if state.get("attempts", 0) < MAX_BROADEN:
            return "broaden"
        return "no_context"

    graph = StateGraph(ChatState)
    graph.add_node("analyze", analyze)
    graph.add_node("retrieve", retrieve)
    graph.add_node("grade", grade)
    graph.add_node("broaden", broaden)
    graph.add_node("generate", generate)
    graph.add_node("no_context", no_context)
    graph.add_node("smalltalk", smalltalk)
    graph.add_node("off_topic", off_topic)

    graph.add_edge(START, "analyze")
    graph.add_conditional_edges("analyze", after_analyze, ["retrieve", "smalltalk", "off_topic"])
    graph.add_edge("retrieve", "grade")
    graph.add_conditional_edges("grade", after_grade, ["generate", "broaden", "no_context"])
    graph.add_edge("broaden", "retrieve")
    for terminal in ("generate", "no_context", "smalltalk", "off_topic"):
        graph.add_edge(terminal, END)
    return graph.compile()


def run_chat(graph, payload: dict) -> dict:
    state: ChatState = graph.invoke(payload)
    relevant = state.get("relevant") or []
    return {
        "answer": state.get("answer", ""),
        "sources": to_sources(relevant) if state.get("grounded") else [],
        "route": state.get("route", "course"),
        "rewritten_query": state.get("search_query"),
        "grounded": bool(state.get("grounded")),
    }
