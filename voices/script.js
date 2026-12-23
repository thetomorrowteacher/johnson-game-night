/* What each person reads in the voice booth. Five short readings, about two minutes in all:
   a voice copy wants one to two minutes of one steady, natural voice. */
window.BOOTH=(function(){
"use strict";
const yes=n=>`My name is ${n}, and this is my real voice. I know Ennis is going to make a computer copy of it, so my character can talk in our family's game. I say yes to that. I'm reading this the way I normally talk, nice and easy, like we're all sitting on the couch.`;
const STORY="Okay, so picture this. The ship is quiet, the stars are sliding past the window, and somebody left the kitchen light on again. Then the whole floor starts to shake. A voice comes over the speaker, and it knows every one of our names. Nobody moved. Nobody even breathed. And that is when the cat knocked over the juice.";
const ASK="Wait, which way are we going? Left, or right? If we take the bridge, we save time, but we lose the map. If we take the tunnel, we keep the map, but it smells like old cheese. What do you think? Three, two, one, vote! All right, the family has spoken. Tunnel it is. Hold your nose.";
const P=(name,hype,funny)=>[
  {title:"Say yes",how:"Your normal voice",text:yes(name)},
  {title:"Tell the story",how:"Like you're telling a friend",text:STORY},
  {title:"Get them hyped",how:"Happy and loud, but no yelling",text:hype},
  {title:"Be funny",how:"Say it with a smile",text:funny},
  {title:"Make the call",how:"Asking, then deciding",text:ASK}];
const PEOPLE=[
  {id:"ennis",name:"Ennis",c:"#F5C518",read:P("Ennis",
    "Crew, listen up! We trained for this. We built this ship with our own hands, and we are not turning around now. Check your seat, check your screen, and check on your neighbor. When I say go, we go together. Johnsons, are you ready? Then let's make some history!",
    "Now, I'm not saying I'm the best player in this family. I'm just saying the scoreboard keeps saying it, and I hate to argue with a scoreboard. Who touched my settings? I had everything set up just right. That's fine. I'll fix it. I always fix it. You're welcome.")},
  {id:"coral",name:"Coral",c:"#C8211A",read:P("Coral",
    "All right, family, I have a plan, and it is a good one. Everybody has a job, and everybody can do it. Take a breath, look at the clues, and help each other out. We have beaten harder games than this one. Hands in the middle. Let's go get it!",
    "Mm-hmm. I saw that. You thought I was looking at my cards, but I see everything. I let you win the first round because I'm nice. That was a gift. The next round is not a gift. Go on and get your snacks now, because you're going to need them.")},
  {id:"essence",name:"Esse",c:"#2E9B2E",read:P("Esse",
    "Okay, okay, I see it now! Look at the pattern. Red door, blue door, then the one with no handle. That's the way through! Stay close and follow my lights. I drew this whole map in my head, and it is about to pay off. Next level, here we come!",
    "First of all, that was not a crash. That was a creative landing. I planned the smoke, I planned the noise, and I definitely planned the part where the door fell off. It's called style. Look it up. Now, who wants to help me find the other wheel?")},
  {id:"eden",name:"Eden",c:"#3F8FD8",read:P("Eden",
    "Let's go! Ten seconds left, down by one, and the ball is in my hands. You already know what time it is. Move your feet, watch the lane, and get ready for the pass. We don't quit, we don't slow down, and we finish strong. That's game!",
    "Did everybody see that? Please tell me somebody was recording. I'm going to need a replay, slow motion, and some music under it. No, I'm not bragging. I'm just describing what happened, and what happened was amazing. Okay, fine, I also tripped. We can cut that part.")},
  {id:"guest",name:"Someone else",c:"#a8204c",read:name=>P(name||"…",
    "Hey, everybody, I made it! You didn't think you were doing this without me, did you? I brought snacks, I brought good luck, and I brought my game face. Show me where to sit and tell me who I'm beating first. Come on, let's get this party started!",
    "Now hold on. Nobody told me there were rules. I've been playing my own way this whole time, and I have to say, my way is better. Look at my points! What do you mean, those are your points? Well, they look very good on me.")}
];
return {PEOPLE};
})();
