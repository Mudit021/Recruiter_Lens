# RecruiterLens 

<div align="center">
  <video src="https://github.com/user-attachments/assets/9a684191-0952-465b-bead-31a02602944e" width="800" controls="controls"></video>
  



</div>

**See your GitHub profile through a Recruiter's eyes.**

RecruiterLens is a developer tool that simulates how a technical recruiter views your GitHub profile. It analyzes your repositories, activity, and documentation to provide a "hireability" score, actionable feedback, and a detailed audit report.

##  Features 

*   **Recruiter-Centric Scoring:** Calculates a score out of 100 based on metrics that actually matter to hiring managers.
*   **Detailed Audit:**
    *   **Project Clarity:** Checks for READMEs and documentation quality.
    *   **Consistency:** Analyzes commit history and recent activity.
    *   **Social Proof:** Evaluates stars and forks to gauge community impact.
    *   **Tech Focus:** Determines if you are a specialist or a generalist.
*   **Actionable Feedback:** Generates specific "Red Flags" (immediate fixes) and "Key Improvements".
*   **Profile Highlights:** Showcases top repositories and language distribution.
*   **Analysis History:** Saves recent searches locally for quick comparison.
*   **Multiple Themes:** Includes Light, Dark (OLED), and Cyberpunk modes.
*   **Fast Analysis:** Uses parallel processing to fetch data quickly without hitting timeouts.

---

##  Tech Stack

*   **Frontend:** HTML5, CSS3 (Modern Variables & Animations), JavaScript (Vanilla).
*   **Backend:** Python, FastAPI.
*   **External API:** GitHub REST API.

---

##  Installation & Setup

### Prerequisites
*   Python 3.8+
*   A GitHub Account (to generate a Personal Access Token).

### 1. Clone the Repository
```bash
git clone https://github.com/Mudit021/RecruiterLens.git
cd RecruiterLens
```

### 2. Backend Setup
Navigate to the backend directory and install dependencies.

```bash
cd backend
pip install fastapi uvicorn requests python-dotenv python-dateutil
```

**Configure GitHub Token:**
To avoid API rate limits (60 requests/hour), you must use a GitHub Personal Access Token (5000 requests/hour).

1.  Go to GitHub Settings > Developer settings > Personal access tokens > Tokens (classic).
2.  Generate a new token with `public_repo` scope.
3.  Create a file named `.env` inside the `backend/` folder.
4.  Add your token:
    ```ini
    GITHUB_TOKEN=ghp_YourGeneratedTokenHere...
    ```

**Run the Server:**
```bash
uvicorn main:app --reload
```
The backend will start at `http://localhost:8000`.

### 3. Frontend Setup
Since the frontend is static HTML/JS, you can simply open the file in your browser.

1.  Navigate to the `frontend/` folder.
2.  Open `index.html` in your preferred web browser.

---

##  How to Use

1.  Ensure the backend server is running.
2.  Open the frontend interface.
3.  Enter a valid **GitHub Username**.
4.  Click **Analyze**.
5.  Review your **Score**, **Verdict**, and **Action Plan**.

---

##  Project Structure

```
RecruiterLens/
├── backend/
│   ├── main.py          # FastAPI entry point
│   ├── analyzer.py      # GitHub API fetching logic
│   ├── scorer.py        # Scoring algorithm & feedback generation
│   └── .env             # Environment variables (GitHub Token)
└── frontend/
    ├── index.html       # Main UI
    ├── style.css        # Styling & Themes
    └── script.js        # Frontend logic & API integration
```

---

##  Scoring Logic

*   **Documentation (20%):** Do your repos have READMEs? Recruiters skip projects they can't understand quickly.
*   **Activity (15%):** Have you coded recently? Gaps > 90 days are flagged.
*   **Impact (15%):** Do you have stars? Social proof validates your skills.
*   **Specialization (10%):** Do you focus on specific languages, or is your profile too scattered?

*   *(Remaining 40% is a base score adjusted by the quality of the above metrics)* 
