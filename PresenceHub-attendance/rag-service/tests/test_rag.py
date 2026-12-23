import io

import pytest
from fastapi.testclient import TestClient

from app.config import Settings
from app.graphs.chat_graph import BroadQuery, QueryAnalysis, RelevanceGrade, build_chat_graph, run_chat
from app.graphs.review_graph import ConceptPlan, ReviewResult, build_review_graph, run_review
from app.ingest import MaterialMeta, build_chunks, extract_text
from app.main import Runtime, create_app
from app.providers import Providers
from app.vectorstore import KnowledgeStore
from tests.fakes import KeywordEmbeddings, ScriptedLLM

LINKED = """## Linked lists
A singly linked list stores nodes; each node holds data and a pointer to the next node.
Insertion at the head is O(1). Deletion needs the previous node. Traversal is O(n)."""
TREES = """## Binary search trees
In a binary search tree every key in the left subtree is smaller than the node key and every key
in the right subtree is larger. Search, insert and delete take O(h) time where h is the height."""
THERMO = """## First law of thermodynamics
Energy can neither be created nor destroyed. For a closed system Q - W = change in internal energy."""


def meta(mid, course, module="", section="", title="Notes", number=0):
    return MaterialMeta(
        material_id=mid, course_id=course, course_code=course.upper(), course_name=f"Course {course}",
        title=title, material_type="NOTES", module_id=module, module_number=number,
        module_title=f"Module {number}" if module else "", section_id=section,
    )


@pytest.fixture()
def store(tmp_path):
    s = KnowledgeStore(KeywordEmbeddings(), tmp_path / "chroma", "test")
    s.upsert_material("m1", "cs", build_chunks(meta("m1", "cs", "mod1", title="Linked list notes", number=1), LINKED))
    s.upsert_material("m2", "cs", build_chunks(meta("m2", "cs", "mod2", section="secA", title="Tree notes", number=2), TREES))
    s.upsert_material("m3", "me", build_chunks(meta("m3", "me", title="Thermo notes"), THERMO))
    return s


# ---------------- Ingestion ----------------

def test_chunks_carry_context_header_and_metadata():
    chunks = build_chunks(meta("m1", "cs", "mod1", title="LL", number=1), LINKED * 10, chunk_size=300, chunk_overlap=50)
    assert len(chunks) > 1
    assert chunks[0].page_content.startswith("[CS — Course cs | Module 1: Module 1 | LL (NOTES)]")
    assert chunks[0].metadata["module_number"] == 1 and chunks[0].metadata["section_id"] == ""


def test_extract_text_docx_and_markdown():
    from docx import Document

    doc = Document()
    doc.add_paragraph("Normalization removes redundancy.")
    buf = io.BytesIO()
    doc.save(buf)
    assert "Normalization" in extract_text("answer.docx", buf.getvalue())
    assert extract_text("notes.md", b"# Title\nbody") == "# Title\nbody"
    with pytest.raises(ValueError):
        extract_text("image.png", b"\x89PNG")


# ---------------- Hybrid retrieval ----------------

def test_search_is_scoped_to_course_and_ranks_relevant_first(store):
    hits = store.search("linked list node insertion pointer", course_id="cs", k=4)
    assert hits and hits[0].metadata["material_id"] == "m1"
    assert all(h.metadata["course_id"] == "cs" for h in hits)


def test_section_specific_materials_are_filtered(store):
    other_section = store.search("binary search tree height", course_id="cs", section_ids=["secB"], k=4)
    assert all(h.metadata["material_id"] != "m2" for h in other_section)
    own_section = store.search("binary search tree height", course_id="cs", section_ids=["secA"], k=4)
    assert own_section[0].metadata["material_id"] == "m2"


def test_delete_material_removes_chunks_from_both_stores(store):
    before = store.count()
    assert store.delete_material("m1") > 0
    assert store.count() < before
    hits = store.search("linked list node insertion", course_id="cs", k=4)
    assert all(h.metadata["material_id"] != "m1" for h in hits)


# ---------------- Chat graph ----------------

def chat_payload(**extra):
    return {
        "question": "How do I insert into a linked list?", "course_id": "cs", "course_code": "CS101",
        "course_name": "Programming", "module_id": None, "module_title": None, "section_ids": None,
        "history": [], **extra,
    }


def test_chat_grounded_answer_with_sources(store):
    llm = ScriptedLLM(
        {
            "QueryAnalysis": lambda m: QueryAnalysis(route="course", standalone_question="linked list insertion"),
            "RelevanceGrade": lambda m: RelevanceGrade(relevant=[1]),
        },
        text="Insert at the head in O(1) [1].",
    )
    graph = build_chat_graph(Providers(Settings(), embeddings=KeywordEmbeddings(), llm=llm), store)
    out = run_chat(graph, chat_payload())
    assert out["grounded"] is True and out["route"] == "course"
    assert out["answer"].endswith("[1].")
    assert len(out["sources"]) == 1 and out["sources"][0]["material_id"] == "m1"


def test_chat_off_topic_skips_retrieval_and_llm(store):
    llm = ScriptedLLM({"QueryAnalysis": lambda m: QueryAnalysis(route="off_topic", standalone_question="cricket")})
    graph = build_chat_graph(Providers(Settings(), embeddings=KeywordEmbeddings(), llm=llm), store)
    out = run_chat(graph, chat_payload(question="Who won the cricket match?"))
    assert out["grounded"] is False and "CS101" in out["answer"]
    assert llm.calls == ["QueryAnalysis"]


def test_chat_broadens_once_then_falls_back(store):
    llm = ScriptedLLM(
        {
            "QueryAnalysis": lambda m: QueryAnalysis(route="course", standalone_question="quantum entanglement"),
            "RelevanceGrade": lambda m: RelevanceGrade(relevant=[]),
            "BroadQuery": lambda m: BroadQuery(query="quantum physics"),
        },
        text="_This isn't covered in your course materials yet — here is a general explanation._",
    )
    graph = build_chat_graph(Providers(Settings(), embeddings=KeywordEmbeddings(), llm=llm), store)
    out = run_chat(graph, chat_payload(question="Explain quantum entanglement", module_id="mod1"))
    assert out["grounded"] is False and out["sources"] == []
    assert llm.calls.count("BroadQuery") == 1 and llm.calls.count("RelevanceGrade") == 2


def test_chat_survives_structured_output_failures(store):
    llm = ScriptedLLM({}, text="Fallback answer [1]")  # every structured call raises → defaults used
    graph = build_chat_graph(Providers(Settings(), embeddings=KeywordEmbeddings(), llm=llm), store)
    out = run_chat(graph, chat_payload())
    assert out["grounded"] is True and out["sources"]


# ---------------- Review graph ----------------

def test_review_clamps_marks_and_returns_sources(store):
    llm = ScriptedLLM(
        {
            "ConceptPlan": lambda m: ConceptPlan(concepts=["linked list insertion", "traversal cost"]),
            "ReviewResult": lambda m: ReviewResult(
                suggested_marks=14.3, verdict="APPROVE", summary="Good.", strengths=["Clear"], improvements=[]
            ),
        }
    )
    graph = build_review_graph(Providers(Settings(), embeddings=KeywordEmbeddings(), llm=llm), store)
    out = run_review(
        graph,
        {
            "course_id": "cs", "course_name": "CS101 — Programming", "module_title": None,
            "assignment_title": "Linked lists", "assignment_description": "Explain insertion in linked lists.",
            "instructions": None, "max_marks": 10,
            "submission_text": "A linked list inserts at the head by pointing the new node to the old head. " * 3,
        },
        model_name="test",
    )
    assert out["suggested_marks"] == 10 and out["verdict"] == "APPROVE"
    assert out["sources"] and out["max_marks"] == 10


def test_review_empty_submission_short_circuits(store):
    llm = ScriptedLLM({})
    graph = build_review_graph(Providers(Settings(), embeddings=KeywordEmbeddings(), llm=llm), store)
    out = run_review(
        graph,
        {"course_id": "cs", "course_name": "CS", "assignment_title": "T", "assignment_description": "D",
         "max_marks": 10, "submission_text": "  "},
        model_name="test",
    )
    assert out["suggested_marks"] == 0 and out["verdict"] == "REVISE" and llm.calls == []


# ---------------- HTTP API ----------------

def test_api_index_chat_delete_and_token(tmp_path):
    settings = Settings(data_dir=tmp_path, RAG_SERVICE_TOKEN="secret")
    llm = ScriptedLLM(
        {
            "QueryAnalysis": lambda m: QueryAnalysis(route="course", standalone_question="first law thermodynamics"),
            "RelevanceGrade": lambda m: RelevanceGrade(relevant=[1]),
        },
        text="Q - W = ΔU [1]",
    )
    app = create_app(Runtime(settings, Providers(settings, embeddings=KeywordEmbeddings(), llm=llm)))
    client = TestClient(app)
    auth = {"X-Service-Token": "secret"}

    assert client.get("/health").json()["status"] == "ok"
    form = {"material_id": "t1", "course_id": "me", "course_code": "ME201", "course_name": "Thermodynamics",
            "title": "Unit 1 notes", "content": THERMO}
    assert client.post("/documents", data=form).status_code == 401
    res = client.post("/documents", data=form, headers=auth)
    assert res.status_code == 200 and res.json()["chunks"] >= 1

    res = client.post("/chat", headers=auth, json={
        "question": "State the first law", "course_id": "me", "course_code": "ME201",
        "course_name": "Thermodynamics", "history": [{"role": "user", "content": "hi"}],
    })
    body = res.json()
    assert res.status_code == 200 and body["grounded"] and body["sources"][0]["material_id"] == "t1"

    assert client.delete("/documents/t1", headers=auth).json()["deleted"] >= 1
    bad = client.post("/documents", headers=auth, data=form, files={"file": ("x.png", b"123", "image/png")})
    assert bad.status_code == 400


# ---------------- Hosting: self-rebuild and public-Space safety ----------------

def test_sync_pulls_every_batch_and_retries(tmp_path):
    import httpx

    from app.sync import SYNC_PATH, KnowledgeSync

    calls = []
    replies = iter([
        httpx.Response(503, json={"message": "cold start"}),
        httpx.Response(200, json={"data": {"processed": 2, "indexed": 2, "failed": 0, "total": 3, "nextCursor": "b"}}),
        httpx.Response(200, json={"data": {"processed": 1, "indexed": 0, "failed": 1, "total": 3, "nextCursor": None}}),
    ])

    def handler(request: httpx.Request) -> httpx.Response:
        calls.append((request.url.path, request.headers.get("x-service-token"), request.read()))
        return next(replies)

    settings = Settings(data_dir=tmp_path, RAG_SERVICE_TOKEN="secret", presencehub_api_url="https://api.example/", sync_batch_size=2)
    sleeps = []
    sync = KnowledgeSync(settings, transport=httpx.MockTransport(handler), sleep=sleeps.append)
    sync.run()

    assert sync.state == "done" and (sync.processed, sync.indexed, sync.failed, sync.total) == (3, 2, 1, 3)
    assert [c[0] for c in calls] == [SYNC_PATH] * 3 and all(c[1] == "secret" for c in calls)
    assert b'"cursor":"b"' in calls[2][2].replace(b" ", b"") and sleeps == [5.0]


def test_sync_gives_up_after_deadline(tmp_path):
    import httpx

    from app.sync import KnowledgeSync

    settings = Settings(data_dir=tmp_path, RAG_SERVICE_TOKEN="s", presencehub_api_url="https://api.example", sync_max_wait_s=0)
    sync = KnowledgeSync(settings, transport=httpx.MockTransport(lambda r: httpx.Response(401, json={"message": "Invalid service token"})))
    sync.run()
    assert sync.state == "failed" and "401" in sync.error


def test_public_space_requires_token_and_sync_needs_api_url(tmp_path):
    open_space = Settings(data_dir=tmp_path, SPACE_ID="someone/presencehub-rag", docs_enabled=False)
    client = TestClient(create_app(Runtime(open_space, Providers(open_space, embeddings=KeywordEmbeddings(), llm=ScriptedLLM({})))))
    assert client.get("/health").status_code == 200 and client.get("/").status_code == 200
    assert client.post("/chat", json={"question": "hi", "course_id": "c", "course_code": "C", "course_name": "C"}).status_code == 503
    assert client.get("/docs").status_code == 404

    local = Settings(data_dir=tmp_path, RAG_SERVICE_TOKEN="t")
    client = TestClient(create_app(Runtime(local, Providers(local, embeddings=KeywordEmbeddings(), llm=ScriptedLLM({})))))
    assert client.post("/sync", headers={"X-Service-Token": "t"}).status_code == 409
    assert client.get("/health").json()["sync"]["configured"] is False


def test_safety_refusal_falls_back_per_chunk(tmp_path):
    class PickyEmbeddings(KeywordEmbeddings):
        """Refuses any batch containing a raw <form> tag, like a provider safety filter."""

        def embed_documents(self, texts):
            if any("<form" in t for t in texts):
                raise Exception("[422] {'message': 'input rejected by content safety screening'}")
            return super().embed_documents(texts)

    s = KnowledgeStore(PickyEmbeddings(), tmp_path / "chroma", "picky")
    html = '## Forms\nA <form action="/register" method="post"> pairs each <label> with an <input>.'
    chunks = build_chunks(meta("h1", "web", title="HTML notes"), LINKED + "\n\n" + html, 220, 0)
    assert len(chunks) > 1 and sum("<form" in c.page_content for c in chunks) == 1
    assert s.upsert_material("h1", "web", chunks) == len(chunks)  # nothing dropped
    stored = s.chroma.get(where={"material_id": "h1"}, include=["documents"])["documents"]
    assert any("<form" in d for d in stored)  # the original text is kept
    assert s.search("register form input", course_id="web")[0].metadata["material_id"] == "h1"
