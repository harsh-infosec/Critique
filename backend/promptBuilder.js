function buildPrompt(profile){
       const prompt = `Roast this GitHub profile.

                      name: "${profile.name}",
                      bio: "${profile.bio}",
                      followers: "${profile.followers}",
                      following: "${profile.following}",
                      publicRepos: "${profile.publicRepos}",
                      joined: "${profile.joined}"

Rules:
- Funny
- Creative
- Mention repo names
- Mention bio if funny
- Max 8 lines
- No hate speech`
console.log(prompt)

  return prompt;
}

export {buildPrompt}