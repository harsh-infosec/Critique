
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { roast } from "./roast.js";

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

// Check whether the backend is running
app.get("/health", (req, res) => {
  res.json({
    success: true,
    message: "Critique backend is running"
  });
});

// Generate a GitHub roast
app.post("/githubRoast", async (req, res) => {
  try {
   const { username, style = "savage" } = req.body;

    // 1. Validate username
    if (!username || typeof username !== "string") {
      return res.status(400).json({
        error: "Please provide a GitHub username"
      });
    }

    const cleanUsername = username.trim();

    if (!/^[a-zA-Z0-9-]{1,39}$/.test(cleanUsername)) {
      return res.status(400).json({
        error: "Invalid GitHub username"
      });
    }

    // 2. Fetch GitHub profile
    const profileResponse = await fetch(
      `https://api.github.com/users/${encodeURIComponent(cleanUsername)}`
    );

    if (profileResponse.status === 404) {
      return res.status(404).json({
        error: "GitHub user not found"
      });
    }

    if (!profileResponse.ok) {
      return res.status(502).json({
        error: "Could not fetch GitHub profile"
      });
    }

    const profile = await profileResponse.json();

    // 3. Fetch repositories
    const repoResponse = await fetch(
      `${profile.repos_url}?per_page=100&sort=updated`
    );

    if (!repoResponse.ok) {
      return res.status(502).json({
        error: "Could not fetch GitHub repositories"
      });
    }

    const repos = await repoResponse.json();

    // 4. Calculate GitHub statistics

const totalStars = repos.reduce(
  (total, repo) => total + repo.stargazers_count,
  0,
);

const totalForks = repos.reduce((total, repo) => total + repo.forks_count, 0);

// Count repositories by primary language
const languageCounts = {};

repos.forEach((repo) => {
  if (repo.language) {
    languageCounts[repo.language] = (languageCounts[repo.language] || 0) + 1;
  }
});

// Get top 5 languages
const topLanguages = Object.entries(languageCounts)
  .sort((a, b) => b[1] - a[1])
  .slice(0, 5)
  .map(([language, count]) => ({
    language,
    count,
  }));

// Calculate account age
const joinedDate = new Date(profile.created_at);

const accountAgeYears = Math.floor(
  (Date.now() - joinedDate.getTime()) / (1000 * 60 * 60 * 24 * 365.25),
);

// Repositories updated within the last year
const oneYearAgo = Date.now() - 365 * 24 * 60 * 60 * 1000;

const recentlyUpdatedRepos = repos.filter(
  (repo) => new Date(repo.updated_at).getTime() >= oneYearAgo,
).length;



    // 5. Select top 5 repositories by stars
    const topRepositories = repos
      .sort((a, b) => b.stargazers_count - a.stargazers_count)
      .slice(0, 5);

    // 6. Prepare GitHub data for Gemini
    const githubData = {
      username: profile.login,
      name: profile.name,
      bio: profile.bio,
      avatar: profile.avatar_url,
      githubUrl: profile.html_url,

      followers: profile.followers,
      following: profile.following,
      publicRepoCount: profile.public_repos,

      totalStars,
      totalForks,
      topLanguages,
      accountAgeYears,
      recentlyUpdatedRepos,

      publicRepos: topRepositories.map((repo) => ({
        name: repo.name,
        stars: repo.stargazers_count,
        forks: repo.forks_count,
        language: repo.language,
        description: repo.description,
        url: repo.html_url,
      })),

      joined: profile.created_at,
    };
   
    // 6. Generate roast
const generatedRoast = await roast(githubData, style);
   

    return res.json({
  success: true,

  profile: {
    username: profile.login,
    name: profile.name || profile.login,
    avatar: profile.avatar_url,
    htmlUrl: profile.html_url,
    bio: profile.bio,

    stars: totalStars,
    forks: totalForks,
    publicRepos: profile.public_repos,
    followers: profile.followers,

    createdAt: profile.created_at,

    topRepos: githubData.publicRepos,

    languages: topLanguages.map((item) => ({
      name: item.language,
      count: item.count,
    })),
  },

  result: generatedRoast,
});

  } catch (error) {
    console.error("Roast generation error:", error);

    return res.status(500).json({
      error: "Something went wrong while generating the roast"
    });
  }
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Critique backend running on port ${PORT}`);
});
