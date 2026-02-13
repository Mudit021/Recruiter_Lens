import requests
import concurrent.futures
import os
from dotenv import load_dotenv
from scorer import calculate_score

load_dotenv()

GITHUB_API = "https://api.github.com"
GITHUB_TOKEN = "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"
HEADERS = {"Authorization": f"token {GITHUB_TOKEN}"} if GITHUB_TOKEN else {}

def analyze_profile(username):
    repos_url = f"{GITHUB_API}/users/{username}/repos?per_page=100"
    try:
        response = requests.get(repos_url, headers=HEADERS, timeout=10)
    except requests.RequestException:
        return {"error": "Failed to connect to GitHub."}

    if response.status_code == 404:
        return {"error": f"User '{username}' not found."}
    elif response.status_code == 403:
        return {"error": "API rate limit exceeded. Please set GITHUB_TOKEN."}
    elif response.status_code == 401:
        return {"error": "Invalid GITHUB_TOKEN. Please check your credentials."}
    elif response.status_code != 200:
        return {"error": f"GitHub API Error: {response.status_code}"}

    repos = response.json()
    
    # Optimization: Fetch READMEs in parallel to avoid timeouts
    with concurrent.futures.ThreadPoolExecutor(max_workers=10) as executor:
        future_to_repo = {executor.submit(check_readme, username, r["name"]): r for r in repos}
        readme_results = {}
        for future in concurrent.futures.as_completed(future_to_repo):
            repo_name = future_to_repo[future]["name"]
            try:
                readme_results[repo_name] = future.result()
            except:
                readme_results[repo_name] = False

    repo_data = []

    for repo in repos:
        repo_info = {
            "name": repo["name"],
            "stars": repo["stargazers_count"],
            "forks": repo["forks_count"],
            "language": repo["language"],
            "has_readme": readme_results.get(repo["name"], False),
            "updated_at": repo["updated_at"]
        } 
        repo_data.append(repo_info)

    return calculate_score(repo_data)


def check_readme(username, repo):
    readme_url = f"{GITHUB_API}/repos/{username}/{repo}/readme"
    try:
        response = requests.get(readme_url, headers=HEADERS, timeout=5)
        return response.status_code == 200
    except requests.RequestException:
        return False
