'use strict';
// Editorial craft scores (0–100), not scraped audience ratings. In order: story,
// performance (including voice acting), entertainment, influence, rewatchability.
// Popularity alone is not a measure of craftsmanship.
(()=>{
const rows=`
Inception|96,92,96,95,94|Layered dream-heist structure and practical spectacle.
The Dark Knight|96,99,97,98,96|Moral tension and a defining central antagonist performance.
Interstellar|93,95,95,94,94|Ambitious cosmic stakes anchored in a parent-child relationship.
Back to the Future|96,94,98,98,98|Exceptionally tight time-travel setup and payoff.
Jurassic Park|90,91,98,99,97|Suspense and groundbreaking creature effects.
The Truman Show|97,96,91,94,92|Inventive premise, satirical writing and a nuanced lead.
The Lord of the Rings: The Return of the King|98,94,97,99,94|Epic culmination with emotional closure and craft at scale.
Avengers: Infinity War|88,91,98,94,95|Ambitious ensemble spectacle and a memorable antagonist.
Pirates of the Caribbean: The Curse of the Black Pearl|88,95,96,91,96|Adventure momentum and the distinctive Jack Sparrow performance.
The Prestige|97,96,91,88,94|Intricate rivalry and carefully planted narrative reversals.
Spider-Man: Into the Spider-Verse|96,94,97,97,96|Inventive visual language married to a strong coming-of-age story.
Toy Story|95,94,95,99,96|Landmark computer animation and enduring character writing.
Finding Nemo|94,93,96,95,95|Emotional family story with memorable character dynamics.
The Lion King|94,93,96,98,97|Memorable music and a resonant coming-of-age arc.
WALL-E|96,92,92,95,92|Expressive visual storytelling with minimal dialogue.
The Princess Bride|91,94,96,94,97|Sharp dialogue, playful genre subversion and enduring appeal.
The Godfather|99,99,92,100,94|Complex family tragedy, subtle performances and enormous cinematic influence.
The Godfather Part II|99,99,90,98,91|Parallel narratives deepen the family's moral decline.
12 Angry Men|99,99,91,96,92|Exceptional dialogue and ensemble tension in a confined setting.
Parasite|99,97,94,96,92|Precise tonal shifts and layered social satire.
Whiplash|97,99,94,90,91|Intense central performances and disciplined editing.
Good Will Hunting|96,98,92,92,93|Character-driven writing and emotionally precise performances.
The Social Network|97,97,92,92,92|Sharp dialogue and competing perspectives on ambition.
The Grand Budapest Hotel|94,96,92,91,94|Distinctive visual composition and tightly constructed comedy.
Memento|97,94,90,92,90|Nonlinear structure makes memory central to the experience.
Dunkirk|91,92,94,91,88|Immersive sound, parallel timelines and sustained tension.
Oppenheimer|97,99,93,96,86|Layered historical drama anchored by a strong ensemble.
Arrival|97,96,89,93,90|Language and nonlinear storytelling reinforce the emotional core.
Blade Runner 2049|92,94,88,91,88|Exceptional visual atmosphere and philosophical science fiction.
The Matrix|96,94,98,100,97|Revolutionary action staging and a durable philosophical premise.
The Lord of the Rings: The Fellowship of the Ring|97,95,96,98,95|Rich world-building and patient ensemble development.
The Lord of the Rings: The Two Towers|95,94,97,98,95|Convincing parallel character arcs and large-scale action.
Star Wars: A New Hope|94,91,97,100,97|Foundational adventure storytelling and transformative effects.
The Empire Strikes Back|97,95,97,99,97|Deep character conflict and an influential darker sequel.
Return of the Jedi|88,90,96,95,94|Emotional redemption and memorable adventure spectacle.
Raiders of the Lost Ark|94,94,98,98,98|Efficient action storytelling and iconic adventure pacing.
Jaws|95,96,97,99,94|Character tension, restraint and masterful suspense.
E.T.|96,95,94,97,94|Tender child-centered storytelling and iconic imagery.
Alien|95,96,94,98,92|Atmospheric production design and tightly controlled suspense.
Aliens|93,95,97,97,95|Distinctive ensemble and carefully escalated tension.
Terminator 2: Judgment Day|95,94,98,99,97|Innovation in effects tied to a compelling protective bond.
Toy Story 3|96,95,95,95,94|Cohesive emotional payoff to the trilogy.
Up|94,94,94,94,92|An expressive opening and memorable emotional journey.
Ratatouille|96,94,95,94,96|A creative premise about artistry and ambition.
Inside Out|97,95,95,97,94|Inventive emotional world-building and mature character writing.
Coco|95,95,96,95,94|Music, family and memory underpin a satisfying narrative.
Spirited Away|98,94,95,99,96|Imaginative world-building and masterful animated storytelling.
Princess Mononoke|97,94,94,96,92|Nuanced conflict between nature and human industry.
Your Name|94,93,94,94,94|Romance and time-shifting mystery with expressive imagery.
Suzume|88,90,92,86,89|Visually expressive adventure with effective emotional themes.
Howl's Moving Castle|89,92,95,94,95|Beautiful fantasy imagery and memorable character relationships.
Spider-Man: Across the Spider-Verse|94,95,97,96,96|Ambitious visual experimentation; intentionally unfinished arc.
The Avengers|85,91,97,95,94|Landmark superhero team-up and entertaining ensemble chemistry.
Guardians of the Galaxy|87,93,96,92,96|Strong ensemble chemistry, music and playful adventure.
Iron Man|88,96,94,96,95|Charismatic lead and a foundational superhero origin.
Black Panther|91,95,93,96,91|Distinctive world-building and a thematically compelling rivalry.
Logan|94,98,93,92,90|Character-focused superhero drama with a strong farewell.
Dune|88,94,93,91,89|Immersive world-building, with setup for the sequel.
Dune: Part Two|94,96,97,95,93|Political conflict and striking large-scale filmmaking.
Mad Max: Fury Road|87,93,99,97,94|Action choreography and visual storytelling carry the experience.
Top Gun: Maverick|88,93,98,92,96|Carefully staged flying action and accessible character stakes.
Gladiator|93,97,96,95,94|Compelling central performance and sweeping historical spectacle.
The Martian|91,95,95,89,94|Engaging problem-solving and an appealing lead.
The Incredibles|95,94,97,95,97|Family dynamics and superhero action reinforce each other.
The Iron Giant|96,94,93,93,92|Economical storytelling with powerful emotional payoff.
Fantastic Mr. Fox|93,95,93,91,94|Distinctive stop-motion craft and dry character humor.
The King's Speech|93,98,89,90,87|Nuanced performances carry an intimate historical drama.
The Imitation Game|88,95,90,88,87|Compelling lead performance despite historical simplification.
Moneyball|94,97,91,91,91|Intelligent dialogue and an unusual sports-drama perspective.
Ford v Ferrari|91,96,96,88,93|Strong performances and immersive racing sequences.
A Beautiful Mind|91,97,91,91,88|A demanding central performance and emotional drama.
The Sixth Sense|96,96,92,95,89|Carefully structured suspense and an impactful reveal.
Catch Me If You Can|93,97,95,91,95|Charismatic performances and propulsive storytelling.
Ocean's Eleven|88,94,97,90,97|Effortless ensemble chemistry and stylish heist construction.
Knives Out|95,95,96,91,95|Clever mystery structure and sharp ensemble work.
The Batman|91,95,93,89,90|Patient detective storytelling and atmospheric craft.
Rocky|96,97,93,98,94|Underdog character study with enduring cultural resonance.
Creed|92,96,94,89,92|Fresh perspective on a familiar franchise and strong performances.
The Sound of Music|91,95,95,98,96|Memorable songs and durable family drama.
Casablanca|98,99,94,100,96|Exceptional dialogue, performances and lasting influence.
The Wizard of Oz|94,94,96,100,96|Landmark fantasy imagery and enduring music.
2001: A Space Odyssey|94,88,82,100,88|Formally daring science fiction and revolutionary visual craft.
Apollo 13|93,96,93,92,91|Tense procedural storytelling and convincing ensemble performances.
Hidden Figures|94,96,92,93,92|Compelling historical drama, strong ensemble and meaningful social themes.
Little Women|96,97,90,92,91|Nuanced characters and an inventive adaptation structure.
Pride & Prejudice|94,96,91,90,94|Expressive performances and romantic tension.
La La Land|93,96,94,93,93|Musical craft and a bittersweet character-driven ending.
Soul|94,94,89,91,90|Philosophical themes and inventive animation.
Encanto|88,93,95,91,94|Memorable songs and intergenerational family conflict.
Zootopia|91,92,95,92,94|Clever world-building and accessible social themes.
The Lego Movie|91,93,95,91,95|Inventive animation and self-aware comedy.
The Wild Robot|94,94,95,88,93|Expressive animation and a resonant found-family story.
Avengers: Endgame|88,93,97,96,94|Satisfying franchise payoff with a large ensemble.
Spider-Man: No Way Home|83,91,97,91,94|Crowd-pleasing reunion and emotional moments; relies on franchise context.
Spider-Man 2|92,94,96,95,96|Heroic responsibility and personal conflict reinforce the action.
Captain America: The Winter Soldier|90,92,95,90,95|Effective political-thriller structure and action staging.
Thor: Ragnarok|84,92,97,89,95|Inventive comedic tone and colorful spectacle.
Black Panther: Wakanda Forever|85,95,89,87,86|Strong grief-centered performances in a sprawling story.
Guardians of the Galaxy Vol. 3|88,94,94,88,92|Emotional character closure and energetic ensemble action.
Doctor Strange|83,91,92,87,91|Distinctive visual effects within a conventional origin story.
Deadpool & Wolverine|76,88,96,84,91|Fan-focused comedy and action with a comparatively thin plot.
Shrek|92,95,96,96,97|Sharp fairy-tale satire and memorable performances.
Shrek 2|90,94,97,94,97|Energetic comedy and memorable musical set pieces.
Kung Fu Panda|91,94,95,91,95|Accessible character growth and strong animated action.
Kung Fu Panda 2|91,93,94,86,93|Emotional backstory adds depth to the action.
How to Train Your Dragon|94,94,96,94,95|Expressive flight sequences and convincing character friendship.
Frozen|87,94,95,96,95|Powerful music and a memorable sibling relationship.
Moana|91,94,96,93,95|Musical adventure with a satisfying personal journey.
The Super Mario Bros. Movie|64,78,90,79,87|Vibrant animation and nostalgic fan appeal; thin plot and character development.
Despicable Me|84,88,94,90,92|Playful humor and an effective found-family arc.
Minions|65,75,88,87,83|Popular comic characters and visual gags; limited narrative depth.
Cars|80,88,90,89,92|Warm character journey with familiar story beats.
Monsters, Inc.|94,94,96,94,96|Clever premise, coherent emotional arc and expressive characters.
Inside Out 2|91,93,95,89,93|Effective depiction of adolescent emotions; familiar sequel structure.
The Hunger Games|87,93,91,92,91|Compelling dystopian premise and strong lead.
The Hunger Games: Catching Fire|92,94,95,92,93|Improved world-building and escalating political stakes.
Harry Potter and the Sorcerer's Stone|85,88,94,94,96|Welcoming magical world and nostalgic adventure.
Harry Potter and the Prisoner of Azkaban|92,94,95,94,96|Distinctive direction and well-integrated mystery.
Harry Potter and the Deathly Hallows – Part 2|90,94,96,95,93|Strong emotional payoff to a long-running story.
Titanic|94,96,96,99,94|Sweeping romance, spectacle and enduring cultural impact.
Avatar|80,91,95,98,92|Transformative visual effects; comparatively conventional narrative.
Avatar: The Way of Water|78,90,95,91,87|Remarkable water imagery; extended and familiar story structure.
Barbie|89,95,94,94,92|Playful production design and layered social comedy.
Home Alone|83,91,96,94,98|Memorable physical comedy and seasonal replay value.
The Polar Express|73,80,85,84,86|Distinctive visual experiment with a simple holiday story.
The Greatest Showman|72,87,94,88,94|Memorable music and spectacle outweigh historical and narrative limitations.
The Karate Kid|89,93,94,94,94|Satisfying mentor-student relationship and underdog arc.
Mission: Impossible – Fallout|87,92,98,93,95|Exceptional practical action and sustained momentum.
The Fast and the Furious|77,85,90,91,90|Distinctive street-racing culture and franchise foundation.
Fast Five|78,87,96,88,93|Entertaining heist spectacle with familiar character beats.
The Mummy|80,90,96,87,95|Charismatic adventure chemistry and playful pacing.
The Bourne Identity|90,93,95,94,93|Tense identity mystery and influential action style.
Transformers|67,79,91,88,85|Visual spectacle and action; weaker characterization and story.
A Quiet Place|91,94,94,91,87|Creative sound-based premise and efficient suspense.
The Pursuit of Happyness|89,97,90,89,89|Moving central performance and a resilient family story.
Forrest Gump|94,98,95,98,95|Memorable central performance and broad cultural resonance.
The Shawshank Redemption|99,99,94,98,97|Patiently developed friendship and exceptional emotional payoff.
The Green Mile|95,98,90,94,90|Strong ensemble and emotionally resonant drama.
The Devil Wears Prada|87,97,94,92,96|Exceptional central performance and sharp workplace comedy.
Mean Girls|89,93,96,95,97|Quotable social satire and memorable ensemble.
Clueless|87,92,95,94,95|Clever modern adaptation and enduring comic style.
Legally Blonde|87,94,95,92,96|Charismatic lead and satisfying reversal of stereotypes.
The Notebook|81,91,89,89,91|Memorable romantic chemistry within a familiar melodrama.
10 Things I Hate About You|88,94,94,91,95|Effective teen comedy and charismatic ensemble.
Crazy Rich Asians|86,92,94,91,93|Entertaining romance and culturally distinctive ensemble.
The Parent Trap|84,89,93,88,94|Charming dual-role performance and family-comedy appeal.
`.trim().split('\n');
const notes=Object.create(null),scores=new Map();
for(const row of rows){const [name,raw,note]=row.split('|');scores.set(name,raw.split(',').map(Number));notes[name]=note;}
for(const item of window.DraftPools.movies.items){const v=scores.get(item[0]);if(!v)throw Error('Unrated film: '+item[0]);item.splice(2,5,...v);}
window.DraftFilmNotes=notes;
})();
