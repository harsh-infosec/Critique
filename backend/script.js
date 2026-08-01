
import express from 'express'

import cors from 'cors'

import {roast} from './roast.js'
const app = express();
app.use(cors());
app.use(express.json());



app.post('/githubRoast' , async (req,res)=>{
    const githubUserName = req.body.username;

    console.log(githubUserName);

   const response = await fetch("https://api.github.com/users/"+githubUserName);
   const profile = await response.json(); // got the user profile



const repoUrl = profile.repos_url;

   const responseForRepo = await fetch(repoUrl);
   const repos = await responseForRepo.json(); //got user repos

   const createdDate = new Date(profile.created_at);
   
  const accountDate = createdDate.toLocaleDateString('en-US', {
    month: 'long', 
    year: 'numeric'
});

   

  



 const githubObj = {
                      name: profile.name,
                      bio: profile.bio,
                      followers: profile.followers,
                      following: profile.following,
                      publicRepos: profile.public_repos,
                      joined: accountDate
                  
                  }
               
               const generatedRoast = await roast(githubObj);
               

              await res.json({roast: generatedRoast})
               
               


   
   
})

app.listen(3000,()=>console.log("server is running"));