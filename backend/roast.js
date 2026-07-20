function roast(playername){
    
    const playerNroast = [{name:"Ronaldo",roast:"bro practice swimming to dive in football"},
                          {name:"Messi",roast:"bro is Alien"},
                          {name:"Neymar", roast:"bro nutmegs his wife"},
                          {name:"Mbappe", roast:"bro born with fast legs  but empty mind"},
                          {name:"Haaland",roast:"bro is born in worng era, use football as a canon ball"}
    ]

    const player = playerNroast.find((p)=>p.name===playername);
    
    return player.roast
}

module.exports = roast;
