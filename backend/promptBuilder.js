function buildPrompt(profile){

       const repoDetails = profile.publicRepos
                  .map((repo)=>{
                    return `${repo.name} | Language: ${repo.language || "Unknown"} | Stars: ${repo.stars} | Description: ${repo.description || "No description"}`;
                  })
                  .join("\n");
       const prompt = `Roast this GitHub profile.

                      name: "${profile.name}",
                      bio: "${profile.bio}",
                      followers: "${profile.followers}",
                      following: "${profile.following}",
                      Public Repo Count: "${profile.publicRepoCount}",

                      Repositories:
                      ${repoDetails},
                      
                      joined: "${profile.joined}"

Rules:
- Be funny and creative.
- Mention specific repository names.
- Use repository languages, stars, and descriptions where relevant.
- Mention the bio if it's funny.
- Maximum 8 lines.
- No hate speech.
`
// console.log(prompt)

  return prompt;
}

export {buildPrompt}