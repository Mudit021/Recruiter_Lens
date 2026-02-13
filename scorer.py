from collections import Counter
import math
from datetime import datetime, timezone
from dateutil import parser

def calculate_score(repo_data):
    total_repos = len(repo_data)

    if total_repos == 0:
        return {
            "score": 0, 
            "verdict": "No public repositories found.",
            "documentation_score": 0,
            "activity_score": 0,
            "impact_score": 0,
            "specialization_score": 0,
            "red_flags": [],
            "suggestions": [],
            "top_repos": [],
            "languages": {}
        }

    readme_count = sum(r["has_readme"] for r in repo_data)
    doc_score = (readme_count / total_repos) * 20

    active_repos = 0
    for r in repo_data:
        last_update = parser.parse(r["updated_at"])
        days_since = (datetime.now(timezone.utc) - last_update).days
        if days_since < 90:
            active_repos += 1

    activity_score = (active_repos / total_repos) * 15

    impactful = sum(r["stars"] >= 3 for r in repo_data)
    impact_score = min(impactful * 3, 15)

    languages = [r["language"] for r in repo_data if r["language"]]
    if languages:
        counts = Counter(languages)
        total_lang = len(languages)
        entropy = -sum((c/total_lang) * math.log(c/total_lang) for c in counts.values())
        specialization_score = max(10 - entropy * 3, 0)
    else:
        specialization_score = 0

    total_score = round(doc_score + activity_score + impact_score + specialization_score, 2)

    verdict = get_verdict(total_score)
    red_flags = generate_red_flags(repo_data, doc_score, activity_score)
    suggestions = generate_suggestions(repo_data, total_score)

    sorted_repos = sorted(repo_data, key=lambda x: x["stars"], reverse=True)
    top_repos = [
        {"name": r["name"], "stars": r["stars"], "language": r["language"] or "Unknown"}
        for r in sorted_repos[:3]
    ]
    language_counts = dict(Counter(languages).most_common(5))

    return {
        "score": total_score,
        "verdict": verdict,
        "documentation_score": round(doc_score, 2),
        "activity_score": round(activity_score, 2),
        "impact_score": round(impact_score, 2),
        "specialization_score": round(specialization_score, 2),
        "red_flags": red_flags,
        "suggestions": suggestions,
        "top_repos": top_repos,
        "languages": language_counts
    }


def get_verdict(score):
    if score >= 75:
        return "Recruiter Ready (Top 10%)"
    elif score >= 50:
        return "Passes Screening (Average)"
    else:
        return "Likely Rejection (Needs Work)"


def generate_red_flags(repo_data, doc_score, activity_score):
    flags = [] 

    if doc_score < 10:
        flags.append("Missing READMEs: Recruiters skip projects they can't understand in 10 seconds.")

    if activity_score < 5:
        flags.append("Inconsistent Activity: Large gaps in commit history signal a lack of coding habit.")

    no_star_repos = sum(r["stars"] == 0 for r in repo_data)
    if no_star_repos > len(repo_data) * 0.7:
        flags.append("Low Social Proof: Recruiters look for stars/forks as validation of your skills.")

    return flags


def generate_suggestions(repo_data, score):
    suggestions = []

    if score < 50:
        suggestions.append("Add 'Tech Stack' & 'Features' sections to READMEs for non-technical recruiters.")
        suggestions.append("Archive incomplete repos. Recruiters prefer 3 polished projects over 20 messy ones.")
        suggestions.append("Commit daily. A green contribution graph is the first thing a recruiter notices.")
    else:
        suggestions.append("Add Live Demo links. Recruiters want to see the app working, not just code.")
        suggestions.append("Use 'STAR' method in descriptions (Situation, Task, Action, Result) to show impact.")
        suggestions.append("Pin your best 6 repositories. Don't make the recruiter dig for your best work.")

    return suggestions
