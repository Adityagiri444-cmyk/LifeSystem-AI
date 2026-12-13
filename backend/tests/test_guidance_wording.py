import json
import pytest
from app.services.guidance import build_facts, build_prompt, validate_llm_output


def _raw(message, tone="encouraging"):
    return json.dumps({"message": message, "tone": tone})


def test_prompt_never_contains_the_word_recovery():
    facts = build_facts(
        "recovery", "stressed", "Read 10 pages", "Three lines about today"
    )
    assert "recovery" not in build_prompt(facts).lower()


def test_prompt_uses_neutral_labels():
    gentle = build_prompt(build_facts("recovery", "stressed", "Read 10 pages", None))
    regular = build_prompt(build_facts("growth", None, "Read 10 pages", None))
    assert "gentle day" in gentle
    assert "regular day" in regular


def test_internal_mode_is_unchanged():
    assert build_facts("recovery", None, None, None)["mode"] == "recovery"


@pytest.mark.parametrize(
    "message",
    [
        "Great job working on your growth today by reading 10 pages.",
        "Well done for reading 10 pages!",
        "Congratulations on finishing your quest.",
        "You completed your reading today.",
    ],
)
def test_praise_or_done_wording_is_rejected(message):
    with pytest.raises(ValueError):
        validate_llm_output(_raw(message))


def test_forward_looking_message_is_accepted():
    out = validate_llm_output(
        _raw("Today, try reading 10 pages and writing three lines about your day.")
    )
    assert out["tone"] == "encouraging"
