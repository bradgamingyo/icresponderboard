// 365 daily questions, one per calendar day (Feb 29 reuses Feb 28).
// Source: NCDOT Incident Management Assistance Patrol (IMAP) Field Training Guide for Responders, 2022 Edition.
// Each entry: [question, [4 choices], correct index, explanation, section + PDF page]
export const DAILY_Q = [
[
"What does \"10-9 your last; you're 10-1\" mean?",
[
"Negative; signal good",
"Standby; you're in service",
"Disregard; you're out of service",
"Repeat your last message; your signal is weak"
],
3,
"10-9 = repeat; 10-1 = signal weak.",
"VE-103 (PDF page 69)"
],
[
"Which way do you angle the plow to push snow to the right shoulder?",
[
"Right",
"Doesn't matter",
"Straight",
"Left"
],
0,
"Angle right to push snow right; left to push left.",
"VE-106 (PDF page 85)"
],
[
"What is \"voice clipping\"?",
[
"Talking over someone",
"Talking too quietly",
"Pushing the button too late or releasing it too soon while talking",
"Using 10-codes"
],
2,
"Push the button, start talking, finish, THEN release.",
"VE-103 (PDF page 68)"
],
[
"For incidents behind hills or curves, should advance warning be used?",
[
"Only if lanes are closed",
"No",
"Only at night",
"Yes, whether or not lanes are closed"
],
3,
"Use AW for hills/curves whether lanes are closed or not.",
"ETC-105 (PDF page 162)"
],
[
"Which hooks are best for smaller cars, if the correct one is used?",
[
"J-hooks",
"Snatch block",
"Clevis shackles",
"Frame keys"
],
3,
"Frame keys are best for smaller cars; J-hooks may not fit.",
"IM-102 (PDF page 195)"
],
[
"Which NC law allows IMAP to divert traffic onto the shoulder for incidents?",
[
"GS 20-157",
"GS 20-146",
"GS 20-168",
"GS 20-141"
],
1,
"GS 20-146 allows diverting traffic onto the shoulder.",
"ETC-104 (PDF page 154)"
],
[
"Where should the black (-) clamp NOT be attached on the disabled vehicle?",
[
"A bare bracket",
"The engine block",
"Clean grounded metal",
"Painted or oily metal"
],
3,
"Ground to clean metal, not painted or oily pieces.",
"MA-104 (PDF page 113)"
],
[
"Why keep the winch cable taut while up-righting?",
[
"To save battery",
"It doesn't matter",
"To keep the vehicle from turning back over",
"To speed it up"
],
2,
"A taut cable prevents the vehicle from rolling back.",
"IM-103 (PDF page 206)"
],
[
"What does ERG stand for?",
[
"Equipment Repair Guide",
"Evacuation Route Guide",
"Emergency Response Guidebook",
"Emergency Roadside Guide"
],
2,
"The ERG helps identify HazMat and find safe distances.",
"IM-106 (PDF page 226)"
],
[
"What is HazMat CLASS 7?",
[
"Miscellaneous",
"Corrosives",
"Radioactive materials",
"Poisons"
],
2,
"Class 7 is radioactive materials.",
"IM-106 (PDF page 222)"
],
[
"When should lateral buffers be used?",
[
"Only on ramps",
"Only at night",
"When buffers are longer than normal, like speeds over 40 mph or behind a hill/curve",
"On every closure"
],
2,
"They add protection in extra-long buffers.",
"ETC-102 (PDF page 147)"
],
[
"What arrow board display is used once center lanes are closed?",
[
"Right arrow",
"Dual arrow",
"Four dots",
"Left arrow"
],
1,
"Center closures use the double arrow to send traffic both ways.",
"ETC-106 (PDF page 167)"
],
[
"What is required for a Return Access Detour (Q-Technique #6)?",
[
"Two IMAP trucks",
"A CMS at the exit",
"The exit must have return access to the roadway",
"A police escort"
],
2,
"The exit must provide return access to the roadway.",
"ETC-108 (PDF page 182)"
],
[
"An over-FULL oil level could mean what?",
[
"The dipstick is broken",
"The engine is brand new",
"Fuel or coolant contamination",
"Normal for diesels"
],
2,
"Over-full oil may indicate fuel or coolant contamination.",
"VE-101 (PDF page 46)"
],
[
"What is the static sign on the IMAP truck's light package?",
[
"ROAD WORK",
"SUDDEN STOPS",
"MOVE OVER",
"SLOW DOWN"
],
1,
"The truck carries a static \"SUDDEN STOPS\" sign.",
"VE-101 (PDF page 40)"
],
[
"To which side of ramps and curves should you plow snow?",
[
"The high side",
"The low side",
"Into the travel lane",
"The middle"
],
1,
"Plow to the low side so meltwater doesn't run back and refreeze.",
"VE-106 (PDF page 85)"
],
[
"What do you paint inside each vehicle's wheel markings?",
[
"The time",
"The date",
"Your P number",
"The first 3 characters of its license plate"
],
3,
"Spray the first 3 letters/numbers of the plate, plus a direction arrow.",
"IM-102 (PDF page 198)"
],
[
"What is a common cause of tractor-trailer fires?",
[
"Exhaust venting toward the trailer igniting cargo",
"Flat tires",
"Low fuel",
"Cold weather"
],
0,
"Most tractor-trailers vent exhaust toward the trailer, which can ignite cargo.",
"IM-105 (PDF page 216)"
],
[
"How long should you let the engine warm up at the start of the walk-around?",
[
"30 minutes",
"3 to 5 minutes",
"15 minutes",
"30 seconds"
],
1,
"Start the engine and let it warm up 3 to 5 minutes.",
"VE-101 (PDF page 48)"
],
[
"If IMAP arrives first at a vehicle fire, where should you park?",
[
"In front of the burning car",
"On the opposite side",
"Leaving room for the Fire Dept. and where fire won't reach you",
"Right next to the burning car"
],
2,
"Leave room for the Fire Department and park out of the fire's reach.",
"IM-105 (PDF page 218)"
],
[
"For a double center lane closure, where should the IMAP truck park?",
[
"On the shoulder",
"Straddling the skip line between the 2 closed lanes",
"In the open lane",
"In the left lane"
],
1,
"Park straddling the skip line between the two closed lanes.",
"ETC-106 (PDF page 170)"
],
[
"When should you NOT plow a road?",
[
"At night",
"If it was treated with salt in the last 1 to 2 hours",
"If it's a bridge",
"If there's snow on it"
],
1,
"Never plow within 1 to 2 hours of salting; sanding is OK.",
"VE-106 (PDF page 82)"
],
[
"A car needs premium gas. What can IMAP do?",
[
"Give diesel",
"Mix gas and diesel",
"Give regular gas (it may run rough) or offer to transport them",
"Refuse to help"
],
2,
"Regular can be used but may run rough; or transport them to buy fuel.",
"MA-101 (PDF page 105)"
],
[
"With standard jumper cables, what is the LAST connection?",
[
"Black (-) clamp to metallic ground on the disabled vehicle",
"Black (-) to the IMAP battery",
"Red (+) to the IMAP battery",
"Red (+) to the dead battery"
],
0,
"Order: red dead, red IMAP, black IMAP, black to ground on the disabled car.",
"MA-104 (PDF page 115)"
],
[
"Who pays for cleaning IMAP uniforms?",
[
"A contracted laundry service",
"NCDOT through a cleaning allowance",
"The responder; there is no cleaning allowance",
"The supervisor"
],
2,
"Responders clean their own uniforms; no allowance is provided.",
"GE-101 (PDF page 15)"
],
[
"What are binoculars on the IMAP truck mainly for?",
[
"Reading HazMat placards from a distance",
"Watching for wildlife",
"Reading mile markers at night",
"Checking the arrow board"
],
0,
"Binoculars let you read hazardous materials placards from a safe distance.",
"VE-102 (PDF page 58)"
],
[
"What part of the IMAP truck should NOT be used for P/P/D?",
[
"The trailer hitch",
"The push bumper",
"The brush/cattle guard",
"The rear tow hooks"
],
2,
"Don't use the brush/cattle guard for P/P/D or up-righting.",
"IM-102 (PDF page 195)"
],
[
"What does 10-53 mean?",
[
"Debris in road",
"Road blocked (all lanes and shoulders closed)",
"One lane closed",
"Disabled vehicle"
],
1,
"10-53 means all lanes and shoulders are closed.",
"VE-103 (PDF page 67)"
],
[
"What is HazMat CLASS 8?",
[
"Corrosives",
"Flammable liquids",
"Explosives",
"Oxidizers"
],
0,
"Class 8 is corrosives.",
"IM-106 (PDF page 222)"
],
[
"Where do you fill out the HP-303 tag?",
[
"In the IMAP truck",
"Standing in the lane next to the vehicle",
"At headquarters",
"On the vehicle's hood"
],
0,
"Remain in the IMAP truck while filling it out.",
"IM-100 (PDF page 187)"
],
[
"What size first aid kit is on each IMAP truck?",
[
"NC 24 Unit First Aid Kit",
"No kit is required",
"10 Unit kit",
"50 Unit kit"
],
0,
"Each truck carries an NC 24 Unit First Aid Kit.",
"VE-102 (PDF page 54)"
],
[
"When pushing a vehicle, which way do you steer to push it to the RIGHT?",
[
"Right",
"Straight",
"Left",
"It depends on the vehicle"
],
2,
"Steering is counter-intuitive: steer left to push right.",
"IM-102 (PDF page 197)"
],
[
"A rehire separated 1 to 2 years must complete how much competency/refresher training with the Statewide IMAP Trainer?",
[
"2 weeks (10 calendar days)",
"1 month",
"3 days",
"1 week (5 calendar days)"
],
0,
"Rehires separated one to two years need two weeks (10 calendar days) of refresher training.",
"Publication Info (intro page ii)"
],
[
"How should long hair be worn on duty?",
[
"Tucked into the shirt",
"Pulled back and off the shoulder",
"Loose under a cap",
"Any way you like"
],
1,
"Long hair must be pulled back and off the shoulder to prevent injury.",
"GE-101 (PDF page 14)"
],
[
"How can a narrow shoulder become a temporary travel lane?",
[
"Combine it with the adjacent lane to make 2 slightly narrow lanes",
"Paint new lines",
"Drive on the grass",
"Remove the guardrail"
],
0,
"Q-Technique #4: combine a narrow shoulder and lane into 2 narrower lanes.",
"ETC-108 (PDF page 181)"
],
[
"Which on-scene question is part of the \"Action\" step?",
[
"How many lanes are blocked?",
"How long could this incident last?",
"Do I have an escape route and where is it?",
"What more can be done?"
],
2,
"The Action step asks about your escape route.",
"GE-102 (PDF page 17)"
],
[
"When should you turn off your emergency lights after leaving a scene?",
[
"After you're back up to speed in traffic",
"Before you leave the scene",
"When the arrow board goes down",
"At the next exit"
],
0,
"Leave lights on until you've re-entered traffic and are up to speed.",
"ETC-100 (PDF page 124)"
],
[
"When should CAUTION be used on the arrow board during a rolling roadblock?",
[
"Always",
"Only when all lanes are blocked",
"When going over 45 mph",
"Never"
],
1,
"Direct traffic to open lanes; use CAUTION only when all lanes are blocked.",
"ETC-103 (PDF page 149)"
],
[
"What are other names for an emergency rolling roadblock?",
[
"Moving closure or rolling slowdown",
"Hold-and-go",
"Lane drop or merge",
"Traffic break or detour"
],
0,
"Rolling roadblocks are also called moving closures or rolling slowdowns.",
"ETC-101 (PDF page 137)"
],
[
"From which side should you approach a disabled vehicle?",
[
"It doesn't matter",
"From the front",
"The traffic side",
"The side furthest from traffic"
],
3,
"Approach on the side furthest from traffic.",
"ETC-100 (PDF page 129)"
],
[
"In a standard single lane closure, where does the first taper cone go?",
[
"In the open lane",
"At the back of the truck",
"On the shoulder edge, in line with the 8th skip",
"On the 1st skip"
],
2,
"The first cone goes at the shoulder edge, in line with the 8th skip.",
"ETC-102 (PDF page 144)"
],
[
"What is the LOWEST priority CMS message?",
[
"Emergencies",
"Road closures within 10 miles",
"Travel times",
"Work zones"
],
2,
"Travel times rank last (#12).",
"VE-107 (PDF page 92)"
],
[
"In a traffic control area, where does traffic return to normal?",
[
"The Transition Area",
"The Advance Warning Area",
"The Termination Area",
"The Activity Area"
],
2,
"The Termination Area is where the TC area ends.",
"ETC-101 (PDF page 133)"
],
[
"Before giving a motorist fuel, what should you ask them to do?",
[
"Sign a form",
"Try starting the vehicle",
"Call their insurance",
"Open the hood"
],
1,
"Ask them to try starting before dispensing fuel.",
"MA-101 (PDF page 104)"
],
[
"What is IMAP's #1 incident priority?",
[
"Vehicle fire",
"HazMat spill or overturned tractor-trailer",
"Accident with no injuries",
"Disabled vehicle"
],
1,
"HazMat spills or overturned tractor-trailers are top priority.",
"IM-101 (PDF page 190)"
],
[
"How many points of contact should you keep when mounting the truck?",
[
"4",
"3",
"1",
"2"
],
1,
"Keep 3 points of contact: one foot on ground, one on step, and a firm grip.",
"VE-101 (PDF page 42)"
],
[
"Standing water is building up from a clogged drain. What can IMAP do?",
[
"Drive through it fast",
"Use a shovel to clear the blockage",
"Nothing, wait for DOT",
"Close the interstate"
],
1,
"IMAP can often clear the drain with a shovel.",
"IM-107 (PDF page 229)"
],
[
"Which uniform item MUST be worn at all times on duty?",
[
"Toboggan",
"Lightweight coat",
"Rain gear",
"Red IMAP shirt"
],
3,
"Red shirt, black cargo pants, black/brown steel-toed boots and the NCDOT badge are required at all times.",
"GE-101 (PDF page 12)"
],
[
"If letting ramp traffic through threatens safety, what should IMAP do?",
[
"Turn off the arrow board",
"Close the ramp entirely",
"Let traffic through anyway",
"Leave the scene"
],
1,
"Close the ramp if accommodating it threatens safety.",
"ETC-107 (PDF page 173)"
],
[
"Where should an HP-303 tag NOT be placed?",
[
"Painted or plastic surfaces",
"The back wheel nearest traffic if no glass",
"The rear window",
"The antenna"
],
0,
"Don't place it on painted or plastic surfaces or where it blocks the driver's view.",
"IM-100 (PDF page 187)"
],
[
"Where does Incident Command typically occur?",
[
"The Termination Area",
"The Investigation Area",
"The Staging Area",
"The Advance Warning Area"
],
1,
"Responders park and Incident Command happens in the Investigation Area.",
"ETC-101 (PDF page 133)"
],
[
"While transporting a motorist, you see a crash. What do you do?",
[
"Don't stop; finish the transport",
"Turn around",
"Drop the motorist at the crash",
"Stop and help immediately"
],
0,
"Make no stops, including incidents, while transporting.",
"MA-103 (PDF page 110)"
],
[
"Before diverting traffic onto the shoulder, what must be true of the shoulder?",
[
"At least 2 lanes wide",
"Wide enough and not occupied by responders",
"Freshly paved",
"Used by emergency vehicles"
],
1,
"The shoulder must be wide enough and free of responders.",
"ETC-101 (PDF page 138)"
],
[
"What does SHP code 10-68 mean?",
[
"Reckless driving",
"Livestock on highway",
"Improperly parked vehicle",
"Investigate report of death"
],
1,
"10-68 is livestock on the highway.",
"VE-103 (PDF page 70)"
],
[
"Which command mode will IMAP responders most often see on scene?",
[
"Single Command",
"Area Command",
"No command",
"Unified Command"
],
3,
"Responders will most often encounter Unified Command.",
"COM-101 (PDF page 25)"
],
[
"On a handheld VIPER radio, what signal strength reading prevents communication?",
[
"Under 10",
"Under 40",
"Under 80",
"Over 90"
],
1,
"A signal strength under 40 prevents communication.",
"VE-103 (PDF page 65)"
],
[
"How long should the IMAP truck charge a dead battery?",
[
"5 to 10 minutes",
"30 seconds",
"1 hour",
"2 minutes"
],
0,
"Let the dead battery charge for 5 to 10 minutes.",
"MA-104 (PDF page 114)"
],
[
"How much coolant do most vehicles hold?",
[
"2 to 3 gallons",
"10 gallons",
"20 gallons",
"Half a gallon"
],
0,
"Most vehicles hold 2 to 3 gallons of coolant.",
"MA-105 (PDF page 117)"
],
[
"What does 10-50 mean?",
[
"Vehicle fire",
"Wrecker needed",
"Road blocked",
"Collision (PD, PI, or F)"
],
3,
"10-50 reports a crash: property damage, personal injury or fatal.",
"VE-103 (PDF page 67)"
],
[
"Before winching, how much tension should be on the cable?",
[
"Slight tension",
"Maximum pull",
"No tension at all",
"Full tension"
],
0,
"Remove slack and place the cable under slight tension first.",
"IM-103 (PDF page 204)"
],
[
"How do you know how far the winch cable can unspool?",
[
"A spray-painted \"end of pull\" mark on the cable",
"Count the wraps",
"Measure each time",
"Pull until it stops"
],
0,
"Don't unspool it fully; mark the end of pull with spray paint.",
"IM-103 (PDF page 204)"
],
[
"You're blocking a center lane. Which arrow board display do you use?",
[
"Dual arrow (merge left or right)",
"Left arrow",
"Right arrow",
"Four dots"
],
0,
"Blocking center lanes = dual arrow.",
"ETC-100 (PDF page 124)"
],
[
"Where should you stand relative to the wind when fighting a fire?",
[
"Upwind (and uphill if you can)",
"It doesn't matter",
"Directly in the smoke",
"Downwind"
],
0,
"Stand upwind and spray downwind.",
"IM-105 (PDF page 217)"
],
[
"If a vehicle can move under its own power, how should it be relocated?",
[
"Winched",
"Pushed by the IMAP truck",
"Dragged with chains",
"Driven, without P/P/D"
],
3,
"Vehicles that can move on their own should be relocated without P/P/D.",
"IM-102 (PDF page 199)"
],
[
"How far from a fire should you stand when using an extinguisher?",
[
"50 feet",
"6 to 8 feet",
"1 to 2 feet",
"20 feet"
],
1,
"Stand 6 to 8 feet away.",
"IM-105 (PDF page 217)"
],
[
"Before moving a vehicle no motorist is operating, what do you do with the steering wheel?",
[
"Leave it free",
"Turn it fully left",
"Remove it",
"Tie it off with a seatbelt or bungee cord"
],
3,
"Shift to gear or park, set the brake, and immobilize the steering wheel.",
"IM-102 (PDF page 199)"
],
[
"Where can IMAP transport a stranded motorist?",
[
"Their home",
"The nearest safe, well-lit exit with telephone access",
"Any destination they ask",
"The nearest hospital"
],
1,
"Transport to the nearest safe, well-lit exit with phone access.",
"MA-103 (PDF page 110)"
],
[
"What kind of voice is best for radio?",
[
"Loud and high-pitched",
"Fast and excited",
"Whispered",
"Medium-paced and monotone"
],
3,
"A medium-paced, monotone voice works best.",
"VE-103 (PDF page 68)"
],
[
"Which is NOT something you relay to TMC for a transport?",
[
"The motorist's home address",
"Locations from and to",
"Number of passengers and gender",
"Mileage before transport"
],
0,
"Relay mileage before and after, passengers and gender, and from/to locations.",
"MA-103 (PDF page 110)"
],
[
"Which area shifts traffic from closed lanes to open lanes?",
[
"The Staging Area",
"The Termination Area",
"The Investigation Area",
"The Transition Area"
],
3,
"The Transition Area shifts traffic before the work zone.",
"ETC-101 (PDF page 133)"
],
[
"On an orange HazMat panel, what does a doubled first digit like \"88\" mean?",
[
"Two different hazards",
"The container is empty",
"No hazard",
"Greater intensity of that hazard"
],
3,
"A repeated digit means greater intensity (88 = stronger corrosive).",
"IM-106 (PDF page 223)"
],
[
"What does dense fog most commonly cause?",
[
"Downed signs",
"Mudslides",
"Hydroplaning",
"Lower speeds, congestion, and rear-end crashes"
],
3,
"Fog limits visibility, slowing traffic and increasing rear-end crashes.",
"IM-107 (PDF page 228)"
],
[
"From what distance must a CMS message be legible from all lanes?",
[
"1/4 mile",
"5,000 feet",
"1,000 feet",
"100 feet"
],
2,
"Messages must be legible from all lanes at 1,000 feet.",
"VE-107 (PDF page 91)"
],
[
"What does 10-23 mean?",
[
"Assignment complete",
"Arrived at scene",
"In service",
"En route"
],
1,
"10-23 is arrived at scene.",
"VE-103 (PDF page 67)"
],
[
"To close an entrance ramp, how should the IMAP truck be parked?",
[
"Sideways across the ramp",
"Front pointing down the ramp with CAUTION facing the intersection",
"On the main lanes",
"Facing up the ramp toward traffic"
],
1,
"Park pointing down the ramp with CAUTION facing the intersection.",
"ETC-107 (PDF page 175)"
],
[
"When changing a tire on the IMAP truck, which jack do you use?",
[
"Bottle jack on a flat piece of metal",
"Rolling jack",
"No jack is needed",
"The motorist's jack"
],
0,
"For IMAP, use the bottle jack stabilized with a flat piece of metal.",
"MA-100 (PDF page 102)"
],
[
"What is the maximum number of panels a CMS message may use?",
[
"4",
"1",
"2",
"Unlimited"
],
2,
"Messages may use up to 2 panels, with no blank panels between.",
"VE-107 (PDF page 93)"
],
[
"Which component of an emergency lane closure is optional based on conditions?",
[
"IMAP truck",
"Buffer",
"Advance warning",
"Taper"
],
2,
"Advance warning is an optional component based on conditions.",
"ETC-102 (PDF page 140)"
],
[
"When must the IMAP truck be checked?",
[
"Once a week",
"Only before the first shift of the week",
"Before and after each shift",
"Only when something seems wrong"
],
2,
"The truck is checked before and after every shift.",
"VE-101 (PDF page 43)"
],
[
"After a Signal 4 in a non-hazardous location, how long before you call SHP for the wrecker's ETA?",
[
"30 minutes",
"10 minutes",
"24 hours",
"2 hours"
],
3,
"Non-hazardous: 2 hours before checking the wrecker's ETA.",
"IM-100 (PDF page 188)"
],
[
"When must a hard hat be worn?",
[
"Only while driving",
"At all times on duty",
"When exposed to falling objects or flying materials",
"Only in winter"
],
2,
"Wear a hard hat when there is danger from falling or flying materials.",
"VE-100 (PDF page 31)"
],
[
"Who dispatches wreckers on a rotation basis for abandoned vehicles?",
[
"The vehicle owner",
"NC State Highway Patrol",
"TMC",
"IMAP"
],
1,
"Wreckers are dispatched on rotation by SHP.",
"IM-100 (PDF page 185)"
],
[
"What do irate motorists typically want?",
[
"To speak to the media",
"To be listened to, respected, and helped",
"To be told what they did wrong",
"To be left alone"
],
1,
"They want to be heard, treated with respect, and have their problem resolved.",
"COM-100 (PDF page 20)"
],
[
"When shifting into 4H or 4L, what gear should the transmission be in?",
[
"Reverse while moving",
"Drive at highway speed",
"Neutral, with the brake pressed",
"Park with engine off"
],
2,
"Hold the brake and shift to neutral, then select 4H/4L.",
"VE-105 (PDF page 79)"
],
[
"Which items may you take home without supervisor approval?",
[
"Traffic cones",
"Uniforms and state-issued pagers or cell phones",
"The jump box",
"Fuel cans"
],
1,
"Equipment stays unless approved; uniforms and state-issued pagers/phones are the exceptions.",
"GE-100 (PDF page 8)"
],
[
"In the phonetic alphabet, what word stands for the letter K?",
[
"KEVIN",
"KING",
"KATE",
"KILO"
],
1,
"K is KING.",
"VE-103 (PDF page 71)"
],
[
"What is the Signal 4 process?",
[
"Ending your shift",
"A HazMat alert",
"Calling SHP for immediate removal of an abandoned vehicle",
"Requesting backup"
],
2,
"Signal 4 requests SHP remove an abandoned vehicle.",
"IM-100 (PDF page 188)"
],
[
"Why might you add EPA-friendly antifreeze to the water extinguisher?",
[
"To make it work on electrical fires",
"To make it smell better",
"To increase pressure",
"To keep it from freezing in cold weather"
],
3,
"A small amount keeps the water from freezing.",
"VE-102 (PDF page 54)"
],
[
"Where does money or a gift left by a citizen go at the end of your shift?",
[
"Given to the next motorist you help",
"Turned in to your supervisor",
"Given to TMC",
"Kept in the truck's glove box"
],
1,
"Money/gifts are turned in to the supervisor at the end of the shift.",
"GE-100 (PDF page 8)"
],
[
"If dispatched, which lane should you steer toward?",
[
"Whichever lane is fastest",
"The lane dispatch says is blocked",
"The right shoulder always",
"The far left lane always"
],
1,
"Steer into the lane mentioned as blocked by the dispatcher.",
"VE-104 (PDF page 75)"
],
[
"What should all arrow boards, DMS and CMS at a scene show?",
[
"Only arrows",
"The same information",
"Nothing until the scene clears",
"Different messages for variety"
],
1,
"All devices should give motorists the same information.",
"ETC-105 (PDF page 162)"
],
[
"When opening a lane, what do you pick up first?",
[
"Buffer cones, starting at the truck",
"Any cone",
"The cone farthest upstream",
"Taper cones from the shoulder"
],
0,
"Pick up the buffer from the truck back to the taper, then the taper.",
"ETC-102 (PDF page 142)"
],
[
"What is the capacity of the bottle jack?",
[
"12 tons",
"6 tons",
"2.5 tons",
"1 ton"
],
1,
"The bottle jack has a 6-ton capacity and can lift the IMAP truck.",
"VE-102 (PDF page 55)"
],
[
"What does 10-17 mean?",
[
"Assignment complete",
"En route",
"Location",
"Arrived at scene"
],
1,
"10-17 means you're on the way.",
"VE-103 (PDF page 67)"
],
[
"An incident is behind a hill or curve. Where should you park?",
[
"Right at the incident",
"Further back so traffic sees you before the curve or crest",
"On the hill crest",
"On the opposite side"
],
1,
"Park back so oncoming traffic can see your truck and devices in time.",
"ETC-100 (PDF page 130)"
],
[
"When hooking up a CMS trailer, how should the safety chains be attached?",
[
"Wrapped around the ball",
"Crossed under the hitch to the truck's bumper",
"Straight and loose",
"Not at all"
],
1,
"Attach the trailer's safety chains in a crossed pattern.",
"VE-107 (PDF page 90)"
],
[
"If using a low-band radio, how do you contact TMC?",
[
"Low-band reaches TMC directly",
"You can't contact TMC",
"By cell/direct connect",
"By CB radio"
],
2,
"Low-band reaches other IMAP units, but you must use cell/direct connect for TMC.",
"VE-103 (PDF page 64)"
],
[
"How many cones does a standard single lane closure use?",
[
"At least 4",
"At least 27",
"At least 18",
"At least 9"
],
3,
"9 cones: a 4-cone taper and a 5-cone buffer.",
"ETC-102 (PDF page 142)"
],
[
"What kind of fire extinguisher is in the IMAP truck bed?",
[
"A CO2 extinguisher",
"A large 2-gallon water extinguisher",
"A foam extinguisher",
"A small ABC"
],
1,
"The truck bed holds a large 2-gallon water extinguisher.",
"VE-102 (PDF page 54)"
],
[
"What is the field call sign series for the Triad region?",
[
"P2xx",
"P1xx",
"P4xx",
"P3xx"
],
3,
"Triad responders use P3xx, with base TMC or Triad.",
"VE-103 (PDF page 66)"
],
[
"In critical thinking on scene, which question belongs to \"Assess Traffic\"?",
[
"How fast are cars traveling?",
"Do I have an escape route?",
"How will lanes be reopened?",
"Are any ramps nearby?"
],
0,
"Assess Traffic asks about speed, where the queue is building and how motorists react.",
"GE-102 (PDF page 17)"
],
[
"What is the PROCEED hand signal?",
[
"Point at the shoulder",
"Palms out toward traffic",
"Point at the motorist, then sweep hand to chest, palm turning in",
"Arms crossed"
],
2,
"Point, make eye contact, then sweep hand to your chest.",
"ETC-104 (PDF page 156)"
],
[
"Which is listed as unacceptable behavior for an IMAP responder?",
[
"Eating lunch near your patrol route",
"Purchasing alcohol while in uniform",
"Calling TMC by cell phone",
"Wearing a winter cap in cold weather"
],
1,
"Buying alcohol in uniform is listed as unacceptable even in appearance.",
"GE-100 (PDF page 8)"
],
[
"Which ERG guide number is for mixed loads or unidentified hazardous cargo?",
[
"Guide 128",
"Guide 114",
"Guide 111",
"Guide 112"
],
2,
"Guide 111 is for mixed or unidentified cargo.",
"IM-106 (PDF page 226)"
],
[
"Which message is the example for a shoulder closure?",
[
"SHOULDER CLOSED / MOVE OVER",
"SHOULDER BLOCKED / SLOW",
"DO NOT STOP",
"DRIVE SAFE"
],
0,
"The MOVE OVER example reads SHOULDER CLOSED, then MOVE OVER.",
"VE-107 (PDF page 95)"
],
[
"How long should a high-speed single lane closure be?",
[
"At least 500 feet",
"At least 320 feet",
"At least 720 feet",
"At least 1,000 feet"
],
2,
"A high-speed single lane closure is at least 720 feet.",
"ETC-102 (PDF page 146)"
],
[
"What is the approximate fully loaded weight of an IMAP truck?",
[
"20,000 lbs or more",
"9,000 to 12,000 lbs",
"15,000 to 18,000 lbs",
"4,000 to 6,000 lbs"
],
1,
"Fully loaded IMAP trucks weigh about 9,000 to 12,000 lbs.",
"VE-101 (PDF page 35)"
],
[
"What should you try first before using the external jumper hookup?",
[
"Push-starting the car",
"The jump box",
"Starter fluid",
"Calling a wrecker"
],
1,
"Use the jump box first; if that fails, use the external hookup.",
"MA-104 (PDF page 114)"
],
[
"Where else can you find the correct tire pressure besides the owner's manual?",
[
"The VIN",
"The tire's sidewall",
"The gas cap",
"The license plate"
],
1,
"Proper pressure is also listed on the tire sidewall.",
"MA-100 (PDF page 99)"
],
[
"What does \"standard\" mean for an emergency lane closure?",
[
"Any closure on an interstate",
"A straight road with traffic at 40 mph or less and no special conditions",
"A closure under 1 hour",
"A closure on a bridge"
],
1,
"Standard = straight road, 40 mph or less past the scene, no extenuating factors.",
"ETC-102 (PDF page 142)"
],
[
"How long can an overheated vehicle take to cool down completely?",
[
"2 minutes",
"5 minutes",
"4 hours",
"30+ minutes"
],
3,
"Overheated vehicles may need 30+ minutes to cool.",
"MA-105 (PDF page 117)"
],
[
"How long should a standard single lane closure be?",
[
"At least 720 feet",
"At least 100 feet",
"At least 1 mile",
"At least 320 feet"
],
3,
"A standard single lane closure is at least 320 feet.",
"ETC-102 (PDF page 142)"
],
[
"When parked in a lane before debris, which way should the arrow direct traffic?",
[
"It doesn't matter",
"Toward the responder",
"Toward the relocation area",
"Away from the responder and relocation area"
],
3,
"The arrow directs traffic away from you and the relocation area.",
"IM-104 (PDF page 213)"
],
[
"Which Ford models are used as IMAP trucks?",
[
"Ranger",
"E-350 van",
"F-250, F-350, or F-450 Super Duty",
"F-150 only"
],
2,
"IMAP trucks are Ford F-250, F-350 or F-450 Super Duty.",
"VE-101 (PDF page 35)"
],
[
"Which incident would most likely need multiple IMAP units?",
[
"An overheated car on the shoulder",
"A single flat tire on the shoulder",
"A motorist out of fuel",
"An emergency rolling roadblock"
],
3,
"Multiple lane closures, multiple vehicles, nearby crashes and rolling roadblocks may need more units.",
"COM-102 (PDF page 28)"
],
[
"What's the difference between DMS and CMS?",
[
"CMS are permanent",
"DMS are permanent and controlled remotely; CMS are portable trailer signs",
"DMS are smaller",
"They're the same thing"
],
1,
"DMS are fixed, larger, and controlled by TMC; CMS are trailer-mounted.",
"VE-107 (PDF page 88)"
],
[
"For a fire under the hood, how far should you raise the hood?",
[
"Raise it all the way",
"Keep it fully closed always",
"Remove the hood",
"Don't raise it fully; it could flare up"
],
3,
"Pull the latch but don't fully raise it; spray into the opening.",
"IM-105 (PDF page 219)"
],
[
"How should you adjust the work light?",
[
"Adjust it with bare hands while on",
"Kick it into place",
"Grab the lamp head",
"Wear gloves and use the handle"
],
3,
"Always wear gloves and adjust the work light by the handle.",
"VE-102 (PDF page 59)"
],
[
"When multiple lanes are diverted, how many cones make the \"tails\" before and after diverting tapers?",
[
"9",
"5",
"3",
"1"
],
2,
"Use 3-cone tails before and after diverting tapers.",
"ETC-104 (PDF page 159)"
],
[
"Who uses call signs P10 through P19?",
[
"Sand truck drivers",
"SHP troopers",
"Statewide trainers",
"Regional TIM Coordinators"
],
3,
"P10-P19 are reserved for Regional TIM Coordinators.",
"VE-103 (PDF page 66)"
],
[
"What tool shows TMC live traffic speeds and full queue length?",
[
"INRIX maps",
"ERG",
"VIPER",
"CMS"
],
0,
"INRIX maps show live speeds and queue length.",
"ETC-108 (PDF page 179)"
],
[
"What should you ALWAYS do with the air compressor when not in use?",
[
"Fill it with water",
"Let the pressurized air out of the tank and hose",
"Disconnect the battery",
"Leave it pressurized for next time"
],
1,
"Always release pressurized air from the tank and hose when not in use.",
"VE-102 (PDF page 56)"
],
[
"Which vehicles are most affected by high winds?",
[
"Small sedans",
"High-profile vehicles with large broad sides",
"Motorcycles only",
"Parked vehicles"
],
1,
"High winds can disrupt high-profile commercial vehicles.",
"IM-107 (PDF page 228)"
],
[
"Which towing accessory is often used to avoid damaging vehicles?",
[
"Frame keys",
"Tow strap",
"J-hooks",
"Crowbar"
],
1,
"A nylon tow strap is often used to avoid vehicle damage.",
"VE-102 (PDF page 62)"
],
[
"During a rolling roadblock, what speed should you travel?",
[
"As fast as traffic",
"Above the speed limit",
"At the speed limit",
"Below the speed limit"
],
3,
"Roadblock speed should be below the speed limit, with gradual changes.",
"ETC-103 (PDF page 149)"
],
[
"How often should you check your rear and side view mirrors while driving?",
[
"Every 30 seconds",
"Every minute",
"At least every 6 to 8 seconds",
"Only when changing lanes"
],
2,
"Check mirrors frequently, at least every 6 to 8 seconds.",
"VE-104 (PDF page 73)"
],
[
"After refilling a tire, how long should you wait before rechecking the pressure?",
[
"No need to recheck",
"5 minutes",
"1 hour",
"30 seconds"
],
1,
"Wait 5 minutes; if pressure dropped, replace with the spare.",
"MA-100 (PDF page 101)"
],
[
"For a large spill, where do you start spreading Quick Dry?",
[
"Anywhere",
"Only at the source",
"At the source, working outward",
"At the far edge, working back toward the source"
],
3,
"Work from the far edge of the spill back to the source.",
"MA-102 (PDF page 108)"
],
[
"Which effect is allowed on CMS messages?",
[
"Scrolling",
"None; no fading, flashing, or moving effects",
"Fading",
"Flashing"
],
1,
"Animated effects aren't allowed; only static arrows as graphics.",
"VE-107 (PDF page 93)"
],
[
"What is the standard lane width?",
[
"12 feet",
"10 feet",
"15 feet",
"8 feet"
],
0,
"Standard lane width is 12 feet.",
"ETC-102 (PDF page 141)"
],
[
"Where should you stand while operating the winch to up-right a vehicle?",
[
"On the overturned vehicle",
"Behind a truck door or other solid structure",
"Next to the cable",
"In front of the truck"
],
1,
"Operate the winch from behind a door or solid structure.",
"IM-103 (PDF page 202)"
],
[
"Which incident ranks LOWEST in IMAP's priorities?",
[
"Disabled vehicle",
"Assisting DOT Maintenance",
"Abandoned vehicle",
"Debris in a travel lane"
],
2,
"Abandoned vehicles rank last (#9).",
"IM-101 (PDF page 190)"
],
[
"What does 10-7 mean?",
[
"In service",
"Arrived at scene",
"Out of service",
"En route"
],
2,
"10-7 is out of service, e.g. breaks or transporting motorists.",
"VE-103 (PDF page 67)"
],
[
"Where do you move an animal carcass?",
[
"The median",
"A grassy area off the road",
"Into the IMAP truck bed",
"The shoulder pavement"
],
1,
"Move carcasses to grass and notify TMC/DOT Maintenance for disposal.",
"IM-104 (PDF page 212)"
],
[
"What is the maximum amount of DIESEL IMAP gives a motorist?",
[
"5 gallons",
"10 gallons",
"1 gallon",
"2 gallons"
],
0,
"Diesel maximum is 5 gallons.",
"MA-101 (PDF page 104)"
],
[
"Where should towing equipment connect on the other vehicle?",
[
"Door handles",
"Bumpers",
"Mirrors",
"Solid parts like frames and axles"
],
3,
"Only connect to solid parts such as frames or axles.",
"VE-102 (PDF page 62)"
],
[
"The radiator hose is tight and can't be squeezed. What does that mean?",
[
"Add water immediately",
"The hose is empty",
"It's safe to open the cap",
"The system is under pressure; don't open the radiator cap"
],
3,
"A tight hose means pressure; do not open the radiator cap.",
"MA-105 (PDF page 118)"
],
[
"What is the Operator's Daily Inspection Sheet form number?",
[
"MCSA1 (or regional equivalent)",
"SHP-50",
"DMV-349",
"EMR-10"
],
0,
"Form MCSA1 or regional equivalent is filled out before and after each shift.",
"VE-101 (PDF page 44)"
],
[
"An abandoned vehicle is blocking a travel lane. When should it be removed?",
[
"Immediately",
"After 24 hours",
"Next business day",
"After 2 hours"
],
0,
"Hazardous locations require immediate removal.",
"IM-100 (PDF page 185)"
],
[
"When should IMAP ask TMC to suggest alternate routes?",
[
"50%+ of lanes closed at peak hours or 1+ mile of congestion",
"Never",
"Any time a lane closes",
"Only for fatal crashes"
],
0,
"Q-Technique #3: alternate routes for 50%+ closed at peak or over 1 mile of backup.",
"ETC-108 (PDF page 181)"
],
[
"What should you do if the work light overheats?",
[
"Point it at traffic",
"Keep it on",
"Pour water on it",
"Turn off the power inverter"
],
3,
"Turn the power inverter off if the work light overheats.",
"VE-102 (PDF page 59)"
],
[
"Which is a sign of road rage?",
[
"Using turn signals",
"Driving the speed limit",
"Driving aggressively and forcing other vehicles to avoid them",
"Asking for directions"
],
2,
"Sudden moves, aggressive driving, threats and challenges are road rage signs.",
"COM-100 (PDF page 20)"
],
[
"Where should the ambulance (EMS) be positioned in the work zone?",
[
"In the queue",
"Behind the IMAP truck",
"With access to injured people and able to leave quickly",
"Blocking all lanes"
],
2,
"EMS needs patient access and the ability to leave quickly.",
"ETC-100 (PDF page 121)"
],
[
"When should motorist cooperation be replaced by a full lane closure?",
[
"When traffic is slow",
"When it's daytime",
"When the motorist agrees",
"When lanes must close 15+ minutes"
],
3,
"Use a full closure for 15+ minutes, fast traffic, or if you can't monitor.",
"ETC-104 (PDF page 155)"
],
[
"What are clevis shackles?",
[
"U-shaped metal bolts with removable pins",
"Chains with J-shaped hooks",
"Metal keys for vehicle frames",
"Nylon straps"
],
0,
"Clevis shackles are U-shaped bolts that fasten hooks, chains and straps.",
"VE-102 (PDF page 62)"
],
[
"Which document is the basis for IMAP's ETC activities?",
[
"The NCDOT Ethics Policy",
"The ERG",
"The MUTCD (especially Chapter 6I)",
"The DMS/CMS Policy"
],
2,
"The Manual on Uniform Traffic Control Devices, Chapter 6I, is the basis.",
"ETC-101 (PDF page 133)"
],
[
"Where do other responders like EMS park for easy access and quick departure?",
[
"The Transition Area",
"The Staging Area",
"The Termination Area",
"The Investigation Area"
],
1,
"The Staging Area allows easy access and rapid departure.",
"ETC-101 (PDF page 133)"
],
[
"When should you use a full closure instead of a center lane closure?",
[
"It's daytime",
"Speeds under 25 mph",
"Speeds above 40 mph",
"One center lane is blocked"
],
2,
"Use a full closure if over 2 lanes, speeds over 40, or side lanes are blocked 15+ minutes.",
"ETC-106 (PDF page 167)"
],
[
"What is draped across a winch cable in case it snaps?",
[
"A traffic cone",
"A heavy blanket or rubber mat",
"Nothing",
"A reflective vest"
],
1,
"A heavy blanket or rubber mat prevents damage or injury if the cable snaps.",
"VE-102 (PDF page 61)"
],
[
"Are IMAP work gloves fireproof?",
[
"Only the left glove",
"No, but they can help prevent burned hands",
"Only when wet",
"Yes, fully fireproof"
],
1,
"Work gloves aren't fireproof but can prevent burns.",
"IM-105 (PDF page 217)"
],
[
"What is the MOST important factor affecting an incident's priority level?",
[
"Vehicle color",
"Time of day",
"Lanes blocked vs. lanes available",
"Your distance from headquarters"
],
2,
"Lanes blocked vs. available is the most important factor.",
"IM-101 (PDF page 190)"
],
[
"How many cones are in a shoulder taper, and how far apart?",
[
"4 cones, 10 feet apart",
"3 cones, 30 feet apart",
"9 cones, 40 feet apart",
"2 cones, 5 feet apart"
],
0,
"A shoulder taper is 4 cones about 10 feet apart, angled toward the lanes.",
"ETC-102 (PDF page 147)"
],
[
"When dispensing Quick Dry, where should you stand if possible?",
[
"Upwind",
"In the spill",
"Downwind",
"In the travel lane"
],
0,
"Stand upwind so the powder doesn't blow into your face.",
"MA-102 (PDF page 108)"
],
[
"Why tap the trunk during your approach?",
[
"To test the paint",
"To make sure no one is inside",
"It's a habit",
"To get the motorist's attention"
],
1,
"Tap the trunk to assure no one is inside.",
"ETC-100 (PDF page 129)"
],
[
"With ramps nearby, what ETC goes down first?",
[
"Nothing; just the arrow board",
"Cones keeping ramp traffic out of the work zone",
"Advance warning",
"The full lane closure"
],
1,
"First keep ramp traffic out of the work zone, then close lanes, then adjust for ramps.",
"ETC-107 (PDF page 173)"
],
[
"How often must you inspect all fire extinguishers?",
[
"Yearly",
"Monthly",
"Weekly",
"Daily"
],
3,
"Inspect all extinguishers daily for charge and monthly inspection status.",
"VE-102 (PDF page 54)"
],
[
"When is using just the IMAP truck (no cones) appropriate for traffic control?",
[
"On the shoulder or for brief closures",
"For closures over 2 hours",
"For all-day closures",
"Never"
],
0,
"The truck alone is used on the shoulder or when closures are brief.",
"ETC-101 (PDF page 137)"
],
[
"How often is an IMAP responder's driving record checked?",
[
"Annually",
"Only at hiring",
"Every month",
"Every 5 years"
],
0,
"Responders need a valid license and an annual driving record check.",
"VE-101 (PDF page 34)"
],
[
"What should you do if you don't have enough cones for a closure?",
[
"Skip the taper",
"Call for a backup unit or Traffic Services/DOT Maintenance",
"Use fewer cones",
"Use the motorist's items"
],
1,
"Call backup or DOT Maintenance if you're short on cones.",
"ETC-102 (PDF page 142)"
],
[
"What should you avoid working on if damaged?",
[
"Front tires",
"Steel rims",
"Custom wheels/rims",
"Spare tires"
],
2,
"Custom wheels are costly, easy to damage, and may have locks.",
"MA-100 (PDF page 99)"
],
[
"How much spilled gasoline threatens to contaminate fresh water?",
[
"Any drop",
"10+ gallons",
"50+ gallons",
"1+ gallon"
],
3,
"Use Quick Dry on fluids that threaten water, e.g. 1+ gallon of gasoline.",
"MA-102 (PDF page 107)"
],
[
"Once a disabled vehicle starts, how long should it run to fully charge?",
[
"10 to 20 minutes",
"2 hours",
"1 minute",
"1 hour"
],
0,
"Let the engine run 10 to 20 minutes.",
"MA-104 (PDF page 114)"
],
[
"Which phrase is part of the IMAP Mission Statement?",
[
"Enforcing traffic laws on state highways",
"Saving lives, time, and money",
"Reducing NCDOT operating costs",
"Towing every disabled vehicle"
],
1,
"The mission ends with improving highway safety, maintaining traffic flow, and saving lives, time, and money.",
"GE-100 (PDF page 7)"
],
[
"How far from your patrol route is best for lunch or breaks?",
[
"Anywhere in the region",
"At headquarters only",
"Between 1 and 5 miles",
"Within 10 to 15 miles"
],
2,
"Breaks should be close to the route; 1 to 5 miles is best.",
"GE-100 (PDF page 8)"
],
[
"When requesting a Signal 4 wrecker, how much of the VIN do you give SHP?",
[
"The first 3 characters",
"The last 5 characters",
"The full VIN",
"None"
],
1,
"Give the last 5 characters of the VIN.",
"IM-100 (PDF page 188)"
],
[
"What tag is placed on abandoned vehicles in non-hazardous locations?",
[
"HP-303",
"EMR-1",
"MCSA1",
"DMV-1"
],
0,
"Abandoned vehicles are tagged with an HP-303 sticker.",
"IM-100 (PDF page 186)"
],
[
"Which drive mode is for everyday driving on dry roads?",
[
"Neutral",
"4-Wheel Low (4L)",
"4-Wheel High (4H)",
"2-Wheel High (2H)"
],
3,
"2H sends power only to the rear wheels for normal dry driving.",
"VE-105 (PDF page 78)"
],
[
"How many extra bags of Quick Dry are kept on the truck?",
[
"2 to 3",
"5 to 6",
"10",
"1"
],
0,
"2 to 3 extra bags are kept to refill the bucket.",
"VE-102 (PDF page 58)"
],
[
"How many digits is a hazardous material's ID number?",
[
"3",
"4",
"2",
"6"
],
1,
"Every hazardous material has a 4-digit ID number.",
"IM-106 (PDF page 223)"
],
[
"If a DMS is within 1/2 mile of where you'd put a CMS, what should you do?",
[
"Put the CMS in front of it",
"Use both",
"Turn the DMS off",
"Use the DMS instead"
],
3,
"Use the DMS rather than CMS if one is within 1/2 mile.",
"VE-107 (PDF page 91)"
],
[
"Where should debris be relocated?",
[
"Under a bridge",
"Into the truck cab",
"The median of the opposite direction",
"The shoulder or a grassy area off the road"
],
3,
"Relocate debris to the shoulder or a grassy area off the roadway.",
"IM-104 (PDF page 211)"
],
[
"How far ahead should you scan while patrolling for incidents?",
[
"12 to 15 seconds",
"30 to 45 seconds",
"1 minute",
"2 to 3 seconds"
],
0,
"Scan 12 to 15 seconds ahead while on patrol.",
"VE-104 (PDF page 75)"
],
[
"Where is the best place to do most maintenance on the IMAP truck?",
[
"At a gas station",
"On the shoulder",
"IMAP headquarters",
"In a parking lot"
],
2,
"Headquarters is best; for emergencies, seek level ground away from traffic.",
"VE-101 (PDF page 42)"
],
[
"What should you drive over at an incident scene?",
[
"Only small debris",
"Fire hoses are fine",
"Nothing; avoid equipment, especially fire hoses",
"Cones are fine"
],
2,
"Do not drive over any equipment, especially fire hoses.",
"VE-104 (PDF page 75)"
],
[
"What should you do before using starter fluid on a disabled vehicle?",
[
"Light a flare nearby",
"Read the instructions and the vehicle owner's manual",
"Nothing, just spray it",
"Spray it into the gas tank"
],
1,
"Read the instructions and owner's manual before using starter fluid.",
"VE-102 (PDF page 60)"
],
[
"If lanes will be blocked 15 minutes or more, what must you deploy?",
[
"Nothing extra",
"Only the arrow board",
"An emergency lane closure with cones",
"A CMS only"
],
2,
"Blocked 15+ minutes means a cone lane closure as soon as possible.",
"ETC-100 (PDF page 131)"
],
[
"An irate motorist is venting. What should you do?",
[
"Interrupt to correct them",
"Argue your side",
"Let them talk until they've vented completely",
"Walk away"
],
2,
"Do not interrupt; let them vent fully, then empathize and offer help.",
"COM-100 (PDF page 21)"
],
[
"What is Unified Command?",
[
"One IC directs everyone",
"TMC runs the scene by radio",
"Each responder works independently",
"ICs of all agencies decide together but each directs their own people"
],
3,
"In Unified Command, ICs decide together but coordinate their own agency's activities.",
"COM-101 (PDF page 25)"
],
[
"For a roadside fire, when are you done spraying water?",
[
"When the fire is out and nearby ground is soaked",
"When the extinguisher is half empty",
"When the flames get smaller",
"After 10 seconds"
],
0,
"Spray until it's out and the ground is thoroughly soaked.",
"IM-105 (PDF page 219)"
],
[
"After refueling, the car still won't start. What next?",
[
"Push the car to the exit",
"Give 5 more gallons of gas",
"Leave right away",
"Give 1 to 2 more gallons and try again"
],
3,
"Provide 1 to 2 more gallons, then offer to arrange more help.",
"MA-101 (PDF page 105)"
],
[
"Where should you operate the winch controller from?",
[
"Sitting on the tailgate",
"Standing over the cable",
"In the travel lane",
"A safe distance, behind the IMAP door"
],
3,
"Operate the winch from a safe distance behind the IMAP door.",
"VE-102 (PDF page 61)"
],
[
"When is it OK to plug a punctured IMAP tire?",
[
"Only on the rear tires",
"Never under any circumstances",
"Always, it's fastest",
"Only when no other options are available"
],
3,
"Don't plug a punctured IMAP tire unless no other options exist.",
"VE-101 (PDF page 42)"
],
[
"Near a possible HazMat scene, you feel dizzy and nauseous. What do you do?",
[
"Drink water and continue",
"Keep working",
"Back away and call for help immediately",
"Move closer to check"
],
2,
"Back away and call for help if you feel sudden symptoms.",
"IM-106 (PDF page 225)"
],
[
"When parked on scene, which way should you angle the front tires?",
[
"Away from your approach path and the incident",
"Toward the incident",
"Toward traffic",
"Straight ahead"
],
0,
"Angle tires away so a struck truck is deflected away from people.",
"ETC-100 (PDF page 123)"
],
[
"How do you dispose of used medical gloves?",
[
"In the regular trash",
"Rinse and reuse them",
"Leave them at the scene",
"In a sealed container marked BIOHAZARD"
],
3,
"Used medical gloves go in a sealed container marked BIOHAZARD.",
"VE-100 (PDF page 31)"
],
[
"What goes under the bottle jack to stabilize it?",
[
"A wood block soaked in water",
"A traffic cone",
"A flat piece of metal",
"A wheel chock"
],
2,
"Place a flat piece of metal under the bottle jack.",
"VE-102 (PDF page 55)"
],
[
"Which is SUGGESTED (not mandatory) PPE?",
[
"Knee pads",
"Safety glasses",
"Hard hat",
"Work gloves"
],
0,
"Knee pads, insect repellent and sunblock are suggested PPE.",
"VE-102 (PDF page 53)"
],
[
"What color spray paint should NOT be used to mark wheels?",
[
"Orange",
"Green",
"White",
"Pink"
],
2,
"Use high-visibility paint, but not white.",
"IM-102 (PDF page 198)"
],
[
"What is the STOP hand signal?",
[
"Point at the motorist, then arms out with palms facing traffic",
"Point at the shoulder",
"Wave arms overhead",
"Sweep hand toward chest"
],
0,
"Point and make eye contact, then arms out, palms flat toward traffic.",
"ETC-104 (PDF page 156)"
],
[
"What is the minimum number of traffic cones an IMAP truck must carry?",
[
"20",
"50",
"12",
"27"
],
3,
"Trucks must carry a minimum of 27 cones.",
"VE-102 (PDF page 59)"
],
[
"Who is responsible for cleanup of non-HazMat crash debris like plastic and glass?",
[
"Towing & Recovery",
"Fire Department",
"NC State Highway Patrol",
"EMS"
],
0,
"Towing & Recovery removes damaged vehicles and non-HazMat crash debris.",
"COM-101 (PDF page 24)"
],
[
"How do you raise the bottle jack?",
[
"Pump the base",
"Turn the lever to the right",
"Turn the lever left",
"Kick the handle"
],
1,
"The bottle jack raises turning right and lowers turning left.",
"MA-100 (PDF page 97)"
],
[
"When will a damaged uniform be replaced?",
[
"Immediately, no return needed",
"Only after 3 damaged items",
"Once a year",
"After the damaged item is returned"
],
3,
"Damaged uniforms are not replaced until they are returned.",
"GE-101 (PDF page 15)"
],
[
"What does the number after the P in a call sign like P311 tell you?",
[
"The shift number",
"The responder's years of service",
"Which region the responder works in",
"The truck's mile marker"
],
2,
"The digit after the P defines the region (P311 = Triad).",
"VE-103 (PDF page 66)"
],
[
"When may you wear the IMAP uniform off duty?",
[
"Never, not even traveling to work",
"Any time",
"On weekends only",
"Only while traveling to or from work"
],
3,
"Don't wear the uniform off duty unless traveling to or from work.",
"GE-101 (PDF page 14)"
],
[
"On scene, how long should IMAP team members stay with the team?",
[
"Until extra help is no longer needed",
"Until TMC calls them",
"Exactly 15 minutes",
"Until the first wrecker arrives"
],
0,
"Remain with the team until extra help is no longer needed.",
"GE-102 (PDF page 18)"
],
[
"Can IMAP move a vehicle that is part of a crash investigation without law enforcement consent?",
[
"Yes, if lanes are blocked",
"Yes, if the owner agrees",
"Yes, at night",
"No, never"
],
3,
"IMAP may NOT move a vehicle in a crash investigation until LE consents.",
"IM-102 (PDF page 193)"
],
[
"What is NOT a goal of IMAP participating in Incident Command?",
[
"Sharing traffic info",
"Playing an active role",
"Taking over or giving orders to other responders",
"Learning details for TMC"
],
2,
"IMAP participates actively but doesn't take over or give orders.",
"ETC-108 (PDF page 180)"
],
[
"What do you shout before moving a vehicle during P/P/D?",
[
"\"WATCH OUT\"",
"Nothing",
"\"HERE WE GO\"",
"\"ALL CLEAR\" (or \"CLEAR THE AREA\") along with honking the horn"
],
3,
"Honk and shout to keep bystanders clear before moving.",
"IM-102 (PDF page 194)"
],
[
"What does 10-78 mean?",
[
"Report of a vehicle fire",
"Report of a disabled vehicle",
"Road blocked",
"Report of an abandoned vehicle"
],
3,
"10-78 is an abandoned vehicle report.",
"VE-103 (PDF page 67)"
],
[
"For incidents behind hills or curves, when must ETC be visible?",
[
"After they pass the IMAP truck",
"Only at night",
"Before motorists enter the curve or reach the top of the hill",
"When they reach the incident"
],
2,
"ETC must be visible before the curve or the crest.",
"ETC-105 (PDF page 161)"
],
[
"If ramps fall inside the TC area, should you make the ETC shorter to avoid them?",
[
"Only at night",
"Only for exit ramps",
"No, extend the TC area to include the ramps",
"Yes, always"
],
2,
"Extend the TC area to include ramps; don't shorten it.",
"ETC-107 (PDF page 173)"
],
[
"Where are flares placed when used for visibility and advance warning?",
[
"On the median",
"Between traffic cones or on the shoulder before the work zone",
"In the open travel lane",
"In the grass"
],
1,
"Flares go between cones or on the shoulder before the work zone.",
"ETC-101 (PDF page 138)"
],
[
"How should unsecured tires be left during a tire change?",
[
"Leaning on the guardrail",
"Laid flat on the ground",
"In the travel lane",
"Standing up against the car"
],
1,
"Lay tires flat so they can't roll into traffic.",
"MA-100 (PDF page 99)"
],
[
"For each Ride Along day, what must a trainee write on the daily summary?",
[
"At least ONE lesson learned",
"Every motorist's name",
"Their break times",
"Their fuel usage"
],
0,
"Write at least one lesson learned for each Ride Along day.",
"OJT Checklists (PDF page 231)"
],
[
"Which of these does IMAP NOT plow or sand?",
[
"Minor icy patches",
"Parking lots",
"Short single-lane ramps",
"Bridges and overpasses"
],
1,
"IMAP doesn't plow or sand sidewalks, driveways or parking lots.",
"VE-106 (PDF page 82)"
],
[
"How many pairs of cargo pants is each responder issued?",
[
"5",
"10",
"7",
"3"
],
0,
"Five pairs of black cargo pants are issued.",
"GE-101 (PDF page 12)"
],
[
"What does 10-79 mean?",
[
"Report of an abandoned vehicle",
"Collision",
"Debris",
"Report of a vehicle fire"
],
3,
"10-79 is a vehicle fire.",
"VE-103 (PDF page 67)"
],
[
"When must the reflective safety vest be worn?",
[
"Only at night",
"Whenever you're outside the IMAP truck",
"Only in work zones",
"Only at crash scenes"
],
1,
"The vest must be worn whenever you're outside the truck.",
"VE-100 (PDF page 31)"
],
[
"What does the four dots (: :) arrow board display mean?",
[
"MERGE RIGHT",
"CAUTION",
"MERGE LEFT",
"ROAD CLOSED"
],
1,
"Four dots = caution, e.g. an occupied shoulder.",
"ETC-100 (PDF page 124)"
],
[
"Which NC law is the Quick Clearance law?",
[
"GS 20-168",
"GS 20-161",
"GS 20-146",
"GS 20-166"
],
1,
"GS 20-161 lets IMAP remove hazards or objects causing severe congestion.",
"IM-102 (PDF page 193)"
],
[
"What is a Collector/Distributor (C/D) ramp?",
[
"An exit-only lane",
"A rest area entrance",
"A truck weigh station",
"A ramp that gives access to multiple routes or directions"
],
3,
"C/D ramps serve multiple routes or directions of travel.",
"ETC-107 (PDF page 172)"
],
[
"Which fuel types does IMAP provide?",
[
"Diesel only",
"Regular gas and diesel",
"Premium gas only",
"Regular, premium and diesel"
],
1,
"IMAP only provides regular gas and diesel.",
"MA-101 (PDF page 104)"
],
[
"Which extinguisher is used on roadside (grass) fires?",
[
"Foam",
"ABC extinguisher",
"CO2",
"Water extinguisher"
],
3,
"Use the water extinguisher for roadside fires.",
"IM-105 (PDF page 218)"
],
[
"Where should you NOT use 4-Wheel High (4H)?",
[
"In snow",
"On dry pavement",
"On slick surfaces",
"Off-road"
],
1,
"4H is for slick or off-road surfaces; don't use it on dry pavement.",
"VE-105 (PDF page 78)"
],
[
"When should you stop approaching a possible HazMat scene?",
[
"The moment you believe HazMat is involved",
"Never",
"When you reach the vehicle",
"When you smell something"
],
0,
"Stop approaching as soon as you believe HazMat is involved.",
"IM-106 (PDF page 225)"
],
[
"When should you sound the air horn while driving?",
[
"Only at night",
"Never while moving",
"Before repositioning in reverse or maneuvering in heavy traffic",
"At every motorist you pass"
],
2,
"Sound the horn before reversing or maneuvering in heavy traffic.",
"VE-104 (PDF page 73)"
],
[
"How do you lower the rolling jack?",
[
"Turn the lever to the left",
"Pump the lever",
"Pull the release cable",
"Turn the lever right"
],
0,
"Raise by pumping; lower by turning the lever left.",
"MA-100 (PDF page 97)"
],
[
"How does a field unit hail TMC?",
[
"\"Hello TMC...\"",
"\"P509 to TMC...\"",
"\"10-4 TMC...\"",
"\"TMC, this is me...\""
],
1,
"Field to base: unit first, then TMC.",
"VE-103 (PDF page 69)"
],
[
"What is the INDICATE MOTORIST signal?",
[
"Palms up",
"Arms crossed overhead",
"Hand on chest sweeping outward to point at the motorist",
"Waving a flashlight"
],
2,
"Start with hand on chest and sweep out to point at the motorist.",
"ETC-104 (PDF page 156)"
],
[
"On the VIPER radio mode selector, what does C-mode do?",
[
"Defines channels to scan",
"Scans the defined channels",
"Talk/listen",
"Turns the radio off"
],
1,
"A = talk/listen, B = define scan channels, C = scan defined channels.",
"VE-103 (PDF page 65)"
],
[
"When stopped in a roadblock, who should be the exiting responder?",
[
"Whoever is closest to traffic",
"The primary unit always",
"The newest responder",
"The one whose driver door is closest to the shoulder or protected"
],
3,
"Choose the responder whose left side is nearest the shoulder or protected.",
"ETC-103 (PDF page 150)"
],
[
"How far apart are the taper cones in a standard closure?",
[
"40 feet",
"30 feet",
"50 feet",
"10 feet"
],
1,
"The 4 taper cones fit in the space of 3 skips, 30 feet apart.",
"ETC-102 (PDF page 142)"
],
[
"What establishes the BEGINNING of the Incident Work Zone?",
[
"The IMAP truck's position",
"The fire truck",
"The wrecker",
"The first cone"
],
0,
"IMAP truck position establishes the beginning of the work zone.",
"ETC-100 (PDF page 120)"
],
[
"If a car has only a radiator (no reserve tank), how much water should you add?",
[
"Until it's just visible; don't top off",
"One cup",
"Until it overflows",
"Fill to the brim"
],
0,
"For a radiator only, add until just visible and do not top it off.",
"MA-105 (PDF page 118)"
],
[
"In a standard single lane closure, how far apart are the buffer cones?",
[
"100 feet",
"10 feet",
"30 feet",
"40 feet (one per skip)"
],
3,
"Each buffer cone sits at the end of a skip, 40 feet apart.",
"ETC-102 (PDF page 142)"
],
[
"What should you do if your truck hydroplanes or skids on ice?",
[
"Brake hard",
"Accelerate",
"Turn the wheel sharply",
"Take foot off the gas and keep the wheel straight"
],
3,
"Resist braking; ease off the gas and keep the wheel straight until traction returns.",
"VE-104 (PDF page 76)"
],
[
"How should you handle a treated (salted or sanded) ice patch?",
[
"Close the lane completely",
"Ignore it",
"Park on the shoulder edgeline with CAUTION and narrow the lane with cones",
"Plow it immediately"
],
2,
"Narrow the lane to slow traffic; treatment works best when cars keep driving over it.",
"IM-107 (PDF page 229)"
],
[
"How far from a travel lane must a CMS sign be?",
[
"At least 1 foot",
"At least 6 feet",
"It can be in the lane",
"At least 50 feet"
],
1,
"The sign must not be within 6 feet of a travel lane.",
"VE-107 (PDF page 91)"
],
[
"Why keep traffic cones clean?",
[
"To prevent rust",
"So they stack faster",
"Dirty cones are less reflective and harder to see",
"It's only for appearance"
],
2,
"Dirty cones are less reflective and harder to see.",
"VE-102 (PDF page 59)"
],
[
"What does P.A.S.S. stand for?",
[
"Pull, Assess, Spray, Step",
"Pull, Aim, Squeeze, Sweep",
"Push, Aim, Spray, Stop",
"Point, Aim, Shoot, Sweep"
],
1,
"P.A.S.S. = Pull the pin, Aim, Squeeze, Sweep.",
"IM-105 (PDF page 217)"
],
[
"What percentage of ALL crashes are secondary crashes?",
[
"5%",
"30%",
"75%",
"50%"
],
1,
"Secondary crashes are 30% of all crashes and 18% of highway fatalities.",
"ETC-108 (PDF page 177)"
],
[
"Who uses call signs P01 through P09?",
[
"Statewide operations personnel",
"New trainees",
"Wrecker companies",
"Supervisors in Triad"
],
0,
"P01-P09 are reserved for statewide operations personnel.",
"VE-103 (PDF page 66)"
],
[
"In the ERG, which pages list materials alphabetically by name?",
[
"White pages",
"Orange pages",
"Yellow pages",
"Blue pages"
],
3,
"Blue pages list materials alphabetically.",
"IM-106 (PDF page 226)"
],
[
"What is the pulling capacity of each IMAP winch?",
[
"3,000 lbs",
"12,000 lbs",
"6,000 lbs",
"20,000 lbs"
],
1,
"Both front and rear winches can pull 12,000 lbs.",
"VE-102 (PDF page 61)"
],
[
"At what sustained wind speed does IMAP stop outdoor operations?",
[
"75+ mph",
"50+ mph",
"15+ mph",
"35+ mph"
],
3,
"IMAP ceases outdoor operations at sustained winds of 35+ mph.",
"IM-107 (PDF page 228)"
],
[
"Who leads a multi-unit rolling roadblock?",
[
"The last unit to arrive",
"The primary unit",
"The newest responder",
"TMC"
],
1,
"The primary unit leads and instructs secondary units.",
"ETC-103 (PDF page 150)"
],
[
"Parked on the shoulder before debris, what arrow board display do you use?",
[
"CAUTION",
"Right arrow",
"Left arrow",
"Dual arrow"
],
0,
"Use CAUTION on the shoulder; switch to an arrow when backup arrives for a roadblock.",
"IM-104 (PDF page 213)"
],
[
"Which is a requirement before IMAP up-rights an overturned vehicle?",
[
"Law enforcement has given consent",
"It's daytime",
"The motorist asks",
"A wrecker is unavailable"
],
0,
"LE consent, experience, blocking traffic, and necessity are all required.",
"IM-103 (PDF page 202)"
],
[
"In the phonetic alphabet, what word stands for the letter H?",
[
"HENRY",
"HOTEL",
"HAROLD",
"HARRY"
],
0,
"H is HENRY.",
"VE-103 (PDF page 71)"
],
[
"Your truck stays stuck after you've tried everything. What's next?",
[
"Ask a motorist to pull you out",
"Notify TMC to contact a wrecker",
"Abandon the truck",
"Keep spinning the tires"
],
1,
"Have TMC contact a wrecker, ideally one contracted with DOT.",
"VE-104 (PDF page 76)"
],
[
"Who may authorize exceptions to the NCDOT DMS/CMS Policy?",
[
"SHP",
"TMC operators",
"Only the Division Engineer",
"Any IMAP responder"
],
2,
"Only the Division Engineer may authorize exceptions.",
"VE-107 (PDF page 92)"
],
[
"What does Signal 1 mean?",
[
"Suspect armed and dangerous",
"Vehicle recovered",
"Meet at",
"Emergency duty"
],
0,
"Signal 1 warns of an armed and dangerous suspect.",
"VE-103 (PDF page 71)"
],
[
"What engages and disengages the 4-wheel drive system?",
[
"The parking brake",
"The arrow board switch",
"Wheel hub locks",
"The winch clutch"
],
2,
"Wheel hub locks engage 4WD; most are manual.",
"VE-105 (PDF page 78)"
],
[
"How many mandatory training modules must IMAP personnel complete every 2 years?",
[
"6",
"2",
"8",
"4"
],
3,
"Four modules of mandatory training are required biennially.",
"Publication Info (intro page ii)"
],
[
"What do you write across the front of an HP-303 tag with a large black marker?",
[
"The license plate",
"Your P number",
"The date of the month the vehicle was inspected",
"The time of day"
],
2,
"Write the date of the month (e.g., 4 for July 4).",
"IM-100 (PDF page 187)"
],
[
"Who should you notify for a high-volume spill?",
[
"No one",
"The local Fire Department",
"A wrecker",
"DOT Maintenance only"
],
1,
"For high-volume spills, notify the local Fire Department.",
"MA-102 (PDF page 107)"
],
[
"What is the gore area?",
[
"A closed lane",
"The merge lane",
"The small triangle of shoulder between a ramp and the main lanes",
"The median"
],
2,
"The gore is the small triangular shoulder area between ramps and lanes.",
"ETC-107 (PDF page 172)"
],
[
"Which role should an IMAP responder NEVER take on?",
[
"Law enforcement officer",
"Traffic control provider",
"Primary unit",
"Incident Commander for IMAP"
],
0,
"Never take on the role of a law enforcement officer or carry unneeded weapons.",
"GE-100 (PDF page 9)"
],
[
"Who disposes of mattresses, appliances, and animal carcasses moved off the road?",
[
"TMC/DOT Maintenance",
"The Fire Department",
"IMAP takes them home",
"SHP"
],
0,
"Contact TMC/DOT Maintenance for disposal of large or non-biodegradable debris.",
"IM-104 (PDF page 212)"
],
[
"What is the most common reason vehicles overheat?",
[
"Low fuel",
"A lack of coolant",
"A dead battery",
"A flat tire"
],
1,
"Vehicles most often overheat from a lack of coolant.",
"MA-105 (PDF page 117)"
],
[
"What is HazMat CLASS 3?",
[
"Flammable liquids",
"Oxidizers",
"Corrosives",
"Flammable solids"
],
0,
"Class 3 is flammable liquids.",
"IM-106 (PDF page 222)"
],
[
"What does 10-1 mean?",
[
"Signal weak",
"Out of service",
"Signal good",
"Stand by"
],
0,
"10-1 is signal weak; 10-2 is signal good.",
"VE-103 (PDF page 67)"
],
[
"Where should advance warning be placed relative to the queue?",
[
"At the front of the queue",
"Right at the incident",
"In the middle of the queue",
"Before the end of the queue, where speeds are normal"
],
3,
"Place AW before the queue and move it to stay ahead of the end.",
"ETC-108 (PDF page 178)"
],
[
"How far should a CMS be from ramps?",
[
"Right in the gore",
"At least 100 feet",
"At least 1,000 feet, and avoid gore areas",
"10 feet"
],
2,
"Keep CMS at least 1,000 feet from ramps and out of gore areas.",
"VE-107 (PDF page 91)"
],
[
"What is the Incident Command System (ICS)?",
[
"An SHP crash report form",
"A standardized, on-scene, all-hazards approach focused on coordination",
"A DMS message library",
"A radio brand used by IMAP"
],
1,
"ICS is a standardized all-hazards approach focused on interoperability and coordination.",
"COM-101 (PDF page 25)"
],
[
"Before using a tool for something other than its intended use, what must be true?",
[
"Safety is not sacrificed and it can handle the strain",
"A supervisor is on scene",
"You've done it before",
"It's an old tool"
],
0,
"Make sure no better tool exists, it can take the load, and safety isn't sacrificed.",
"VE-102 (PDF page 51)"
],
[
"Where do secondary crashes most often happen?",
[
"At the IMAP truck",
"The termination area",
"The end of the queue",
"The front of the queue"
],
2,
"The end of the queue is the hot spot for secondary crashes.",
"ETC-108 (PDF page 178)"
],
[
"With a center lane closure, the safest escape route may be where?",
[
"Behind the truck",
"Over the median",
"Across open lanes",
"Directly ahead"
],
3,
"For center closures, the safest escape route may be straight ahead.",
"ETC-106 (PDF page 167)"
],
[
"Which can TMC dispatchers do to help ETC?",
[
"Direct traffic by hand",
"Tow vehicles",
"Activate DMS for advance warning",
"Place cones"
],
2,
"TMC monitors traffic, warns responders, runs DMS, and plans detours.",
"ETC-101 (PDF page 134)"
],
[
"How soon should you estimate how long an incident will last?",
[
"When you leave",
"After the wrecker arrives",
"As soon as possible upon arrival",
"Only if TMC asks"
],
2,
"Determine an estimated duration as soon as possible after arriving.",
"ETC-101 (PDF page 135)"
],
[
"In a typical incident work zone, how much road does the fire truck take?",
[
"Half a lane",
"Only the shoulder",
"All lanes",
"Lane + 1"
],
3,
"The fire truck takes LANE + 1, acting as a barrier and screen.",
"ETC-100 (PDF page 121)"
],
[
"How many cones and feet is a standard 3-lane closure?",
[
"18 cones, 640 feet",
"36 cones, 1,280 feet",
"27 cones, 960 feet",
"20 cones, 720 feet"
],
2,
"Three lanes = 27 cones and 960 feet (about 408 paces).",
"ETC-102 (PDF page 142)"
],
[
"What must you give TMC when you begin (10-41) and end (10-42) your tour of duty?",
[
"Your fuel level",
"Your truck's mileage",
"Your supervisor's name",
"Your cone count"
],
1,
"Responders give truck mileage at both 10-41 and 10-42.",
"VE-103 (PDF page 68)"
],
[
"To keep a vehicle going straight while pushing, where do you push?",
[
"Its center mass",
"Its rear wheel",
"Its left corner",
"Its right corner"
],
0,
"Push or pull on the center mass to keep it straight.",
"IM-102 (PDF page 197)"
],
[
"What does 10-9 mean?",
[
"Disregard",
"Stand by",
"Negative",
"Say again/repeat"
],
3,
"10-9 asks for a repeat.",
"VE-103 (PDF page 67)"
],
[
"When adding water to cool an engine, the vehicle must be what?",
[
"ON, so it can pump coolant",
"OFF",
"In neutral and coasting",
"Jacked up"
],
0,
"The vehicle must be on to pump coolant/water to the engine.",
"MA-105 (PDF page 117)"
],
[
"Which factor makes stopping distance LONGER?",
[
"Brakes that are hot from overuse",
"Dry pavement",
"Lower speed",
"Steady brake pressure"
],
0,
"Higher speed, wet pavement and hot brakes all lengthen stopping distance.",
"VE-104 (PDF page 74)"
],
[
"In a single-unit roadblock, when do you turn on the arrow board?",
[
"Never",
"Before entering traffic",
"Only after stopping",
"Within 1/2 mile of the incident or when it's in sight"
],
3,
"Activate the arrow board within 1/2 mile or once the incident is in sight.",
"ETC-103 (PDF page 151)"
],
[
"Traffic is swerving to avoid a small piece of debris. What should you do?",
[
"Wait for DOT Maintenance",
"Leave it, it's small",
"Remove it, regardless of size",
"Report it and keep patrolling"
],
2,
"If traffic tries to avoid debris, it should be removed.",
"IM-104 (PDF page 211)"
],
[
"When do you turn in the Operator's Daily Inspection Sheet to your supervisor?",
[
"At the end of each shift",
"Once a month",
"At the end of each week",
"Only if there's a problem"
],
2,
"Responders turn it in to their supervisor at the end of each week.",
"VE-101 (PDF page 44)"
],
[
"When can a multi-unit rolling roadblock start?",
[
"Once all requested units have arrived",
"When TMC says so",
"As soon as one unit is there",
"After 10 minutes regardless"
],
0,
"Don't start until all requested units arrive.",
"ETC-103 (PDF page 150)"
],
[
"What is Quick Dry?",
[
"A fire suppressant",
"A white granular powder spread over spills for traction",
"A spray that dries wet roads",
"A tire sealant"
],
1,
"Quick Dry is a white granular powder for fluid spills.",
"MA-102 (PDF page 107)"
],
[
"How should oncoming traffic see the IMAP arrow board?",
[
"It doesn't matter",
"Head on, not at an angle",
"From the side",
"At a 45-degree angle"
],
1,
"Position so traffic views the arrow board head on.",
"ETC-100 (PDF page 123)"
],
[
"When parking, how should you position so your first movement later is easy?",
[
"Across two lanes",
"So you must back out",
"Facing oncoming traffic",
"So your first movement is FORWARD"
],
3,
"Park or pull through so the first movement when driving resumes is forward.",
"VE-104 (PDF page 74)"
],
[
"What is the purpose of emergency traffic control (ETC)?",
[
"Create a safe area around the scene while keeping traffic flowing",
"Stop all traffic until the scene is clear",
"Issue citations",
"Detour all traffic off the interstate"
],
0,
"ETC creates a safe area while keeping traffic moving.",
"ETC-101 (PDF page 133)"
],
[
"What is the surest way to cut incident duration and secondary crashes (done safely)?",
[
"Waiting for every agency",
"Rapid lane clearance",
"Closing extra lanes",
"Turning off DMS"
],
1,
"Safe rapid lane clearance decreases duration, congestion and risk.",
"ETC-108 (PDF page 180)"
],
[
"In the phonetic alphabet, what word stands for the letter Q?",
[
"QUINCY",
"QUEBEC",
"QUEEN",
"QUICK"
],
2,
"Q is QUEEN.",
"VE-103 (PDF page 71)"
],
[
"You're holding a lane closure when a higher priority incident comes in. What should you do?",
[
"Leave the cones and go",
"Don't leave the scene unprotected; call for backup",
"Pick up the cones and leave",
"Ignore the new incident"
],
1,
"Never leave an ETC scene unprotected; call for a backup unit.",
"IM-101 (PDF page 191)"
],
[
"What is the distance from skip to skip?",
[
"10 feet",
"30 feet",
"50 feet",
"40 feet"
],
3,
"Skip to skip is 40 feet.",
"ETC-102 (PDF page 141)"
],
[
"As a public servant, whose interest comes first for an IMAP responder?",
[
"The responder's own",
"The supervisor's",
"The wrecker company's",
"The public's"
],
3,
"Public interest comes before a responder's own self-interest.",
"GE-100 (PDF page 7)"
],
[
"How many 2-gallon fuel cans is each IMAP truck equipped with?",
[
"6",
"2",
"4",
"1"
],
1,
"Each truck has two 2-gallon cans.",
"VE-102 (PDF page 57)"
],
[
"Which items are NOT allowed in the IMAP truck cab?",
[
"Items under pressure, like aerosol cans",
"Paperwork",
"A handheld radio",
"Food and drinks"
],
0,
"Pressurized items like aerosol cans aren't allowed in the cab.",
"VE-101 (PDF page 43)"
],
[
"A motorist wants to file a formal complaint. What do you give them?",
[
"Your IMAP supervisor's name and contact info",
"TMC's radio channel",
"The SHP non-emergency number",
"Your personal cell number"
],
0,
"Provide the supervisor's name and contact info, then notify the supervisor right away.",
"COM-100 (PDF page 21)"
],
[
"What must be true of the jump box before use?",
[
"It must be fully charged",
"It must be warmed up",
"It must be filled with water",
"It must be connected to the truck"
],
0,
"The jump box must be fully charged before use.",
"VE-102 (PDF page 57)"
],
[
"What does TMC stand for?",
[
"Traffic Monitoring Crew",
"Tactical Message Center",
"Traffic Management Center",
"Transportation Mobility Command"
],
2,
"TMCs detect incidents, notify responders, and run DMS messaging.",
"COM-101 (PDF page 24)"
],
[
"Where should the coolant level be in the radiator reservoir?",
[
"Below MIN",
"Between MIN and MAX",
"Above MAX",
"At the very top of the cap"
],
1,
"Coolant should be between the MIN and MAX lines.",
"VE-101 (PDF page 47)"
],
[
"Which dead battery should you NEVER jumpstart?",
[
"One that is just discharged",
"One on a truck",
"One in an older car",
"One that is frozen, warped, or leaking"
],
3,
"Never jump a frozen, expanded, warped or damaged battery.",
"MA-104 (PDF page 113)"
],
[
"Who must approve any alterations to the IMAP vehicle?",
[
"TMC",
"Any supervisor in any region",
"The Equipment Shop",
"The responder"
],
2,
"IMAP responders are not mechanics; the Equipment Shop approves alterations.",
"VE-101 (PDF page 42)"
],
[
"When reopening lanes, what is the last step before re-entering traffic?",
[
"Take down the taper",
"Turn off emergency lights",
"Leave the truck in the lane",
"Reposition the truck to the shoulder and set CAUTION"
],
3,
"Move the truck to the shoulder last and set the arrow board to CAUTION.",
"ETC-102 (PDF page 144)"
],
[
"What happens to a flat tire from the IMAP truck?",
[
"Leave it on the shoulder",
"Give it to a motorist",
"Throw it away",
"Return it to maintenance and document it in the EMR booklet"
],
3,
"Return the flat to maintenance and log it in the EMR.",
"MA-100 (PDF page 102)"
],
[
"When a closure needs adjusting, what should you do with the cones?",
[
"Pick them all up and start over",
"Leave them and add more",
"Call for a new truck",
"Shift existing cones rather than add new ones"
],
3,
"Shift existing cones into new positions when adjusting.",
"ETC-102 (PDF page 147)"
],
[
"Where should fuel cans be placed when refueling them?",
[
"On the tailgate",
"On the ground",
"In the truck bed",
"In the cab"
],
1,
"Place fuel cans on the ground before refueling.",
"VE-101 (PDF page 49)"
],
[
"What does 10-22 mean?",
[
"Location",
"Ending tour of duty",
"Disregard",
"Negative"
],
2,
"10-22 cancels a request or corrects wrong info.",
"VE-103 (PDF page 67)"
],
[
"If you're not sanding while plowing, what is the order?",
[
"Only plow",
"Only sand",
"Sand first, plow second",
"Plow first, sand second"
],
3,
"Plow first, then sand.",
"VE-106 (PDF page 86)"
],
[
"Which agency is responsible for treating and clearing roads affected by adverse weather?",
[
"Traffic Services/DOT Maintenance",
"Towing & Recovery",
"NC State Highway Patrol",
"Local Fire Department"
],
0,
"DOT Maintenance repairs roads, treats weather, and adds ETC when needed.",
"COM-101 (PDF page 24)"
],
[
"What color are IMAP cargo pants?",
[
"Khaki",
"Gray",
"Navy",
"Black"
],
3,
"The uniform calls for black cargo pants.",
"GE-101 (PDF page 12)"
],
[
"Should IMAP ever enter an abandoned vehicle?",
[
"Only if unlocked",
"Yes, to steer it",
"Never; notify law enforcement if suspicious",
"Yes, to find the registration"
],
2,
"IMAP should never enter an abandoned vehicle.",
"IM-100 (PDF page 186)"
],
[
"Who notifies the Fire Department to send HazMat crews?",
[
"IMAP directly",
"SHP only",
"The motorist",
"TMC"
],
3,
"IMAP notifies TMC, and TMC notifies the local Fire Dept.",
"IM-106 (PDF page 221)"
],
[
"Where is the NC State Flag on the IMAP uniform?",
[
"Right shoulder",
"Left sleeve",
"Hat",
"Back of the shirt"
],
1,
"The NC State Flag goes on the left sleeve.",
"GE-101 (PDF page 12)"
],
[
"Which can be grounds for discipline up to dismissal under the Workplace Safety Manual?",
[
"Not wearing a seat belt",
"Taking a lunch break",
"Asking a backup unit for help",
"Calling TMC too often"
],
0,
"Moving violations like speeding or no seat belt are listed.",
"GE-100 (PDF page 9)"
],
[
"What does VIPER stand for?",
[
"Virtual Interstate Patrol Radio",
"Vehicle Incident Patrol Emergency Radio",
"Voice Interoperability Plan for Emergency Responders",
"Very Important Patrol Emergency Relay"
],
2,
"VIPER is the Voice Interoperability Plan for Emergency Responders (800 MHz).",
"VE-103 (PDF page 64)"
],
[
"To help keep an overheating engine cooler on the way to the exit, the motorist can turn off what?",
[
"The wipers",
"The radio",
"The headlights",
"The heat inside the vehicle"
],
3,
"Turning off the inside heat pulls more heat from the engine.",
"MA-105 (PDF page 117)"
],
[
"How long is one skip (lane line stripe)?",
[
"40 feet",
"12 feet",
"30 feet",
"10 feet"
],
3,
"A skip is 10 feet long.",
"ETC-102 (PDF page 141)"
],
[
"When do you contact TMC with initial details at a scene?",
[
"After you've helped the motorist",
"Only if asked",
"Before exiting the vehicle",
"When you leave"
],
2,
"Contact TMC with initial details before exiting the truck.",
"ETC-100 (PDF page 126)"
],
[
"How many cones does a high-speed single lane closure use?",
[
"At least 12",
"At least 18",
"At least 9",
"At least 27"
],
1,
"18 cones: a 9-cone taper and a 9-cone buffer.",
"ETC-102 (PDF page 146)"
],
[
"Which word should NOT be used on a CMS message?",
[
"CLOSED",
"BLOCKED (use CLOSED)",
"AHEAD",
"CRASH"
],
1,
"Don't use BLOCKED; use CLOSED instead.",
"VE-107 (PDF page 93)"
],
[
"When is the informal walk-around performed?",
[
"Once a week",
"Every time you exit and re-enter the vehicle",
"Only before each shift",
"Only at the end of the shift"
],
1,
"The informal walk-around happens each time you exit and re-enter.",
"VE-101 (PDF page 43)"
],
[
"Which lanes should you close if you must close lanes?",
[
"Every lane next to the incident",
"All lanes, to be safe",
"The left lane always",
"Only lanes already blocked or that must close for safety"
],
3,
"Try not to close lanes; close only those already blocked or needed for safety.",
"ETC-101 (PDF page 135)"
],
[
"In the shutdown procedure, why leave space when filling fuel cans?",
[
"So they're lighter",
"So they don't need labels",
"Room for fume expansion",
"To save fuel"
],
2,
"Don't overfill fuel cans; leave space for fume expansion.",
"VE-101 (PDF page 49)"
],
[
"In optimal conditions, what can the IMAP truck pull?",
[
"Nothing; it can't tow",
"A fully loaded tractor-trailer",
"Only motorcycles",
"Only small cars"
],
1,
"Its towing capacity can pull a fully loaded tractor-trailer in optimal conditions.",
"VE-101 (PDF page 35)"
],
[
"What percentage of ALL highway fatalities are from secondary crashes?",
[
"3%",
"18%",
"30%",
"50%"
],
1,
"Secondary crashes cause 18% of all highway fatalities.",
"ETC-108 (PDF page 177)"
],
[
"Another agency questions what you're doing. What should you NOT do?",
[
"Notify your supervisor if conflict persists",
"Calmly explain your actions",
"Compromise safety because of a disagreement",
"Ask for their input"
],
2,
"Explain calmly and seek input, but never compromise safety over a disagreement.",
"COM-101 (PDF page 26)"
],
[
"How can you reduce traffic speed past the scene using cones?",
[
"Place cones on the shoulder only",
"Push buffer cones closer to the open lane to narrow it",
"Spread cones farther apart",
"Remove the taper"
],
1,
"Narrowing the adjacent lane with the buffer can slow traffic.",
"ETC-102 (PDF page 147)"
],
[
"What can \"double-loop\" cables help prevent?",
[
"Rust",
"Hooks and chains getting stuck under the up-righted vehicle",
"Cable snapping",
"Traffic delays"
],
1,
"Double-loop cables keep gear from getting trapped under the vehicle.",
"IM-103 (PDF page 203)"
],
[
"What radio channel does the primary unit tell backup units to switch to?",
[
"The tactical channel",
"The low-band channel",
"The SHP channel",
"The CB channel"
],
0,
"The primary unit instructs backup units to switch to the tactical channel.",
"COM-102 (PDF page 29)"
],
[
"How long is a standard single center lane closure?",
[
"At least 720 feet",
"At least 420 feet",
"At least 200 feet",
"At least 320 feet"
],
1,
"Standard center lane closures are at least 420 feet, 11 skips.",
"ETC-106 (PDF page 168)"
],
[
"How many lines of text can a CMS show at once?",
[
"1",
"3",
"8",
"5"
],
1,
"CMS shows 3 lines, each about 8 to 9 characters, per panel.",
"VE-107 (PDF page 93)"
],
[
"What does 10-12 mean?",
[
"Disregard",
"Road blocked",
"Stand by/stop",
"Signal weak"
],
2,
"10-12 is stand by.",
"VE-103 (PDF page 67)"
],
[
"Where does TMC get the weather alerts it passes to IMAP?",
[
"The National Weather Service",
"Local TV news",
"Motorists",
"Social media"
],
0,
"TMC relays NWS alerts and timeframes over the radio.",
"IM-107 (PDF page 228)"
],
[
"During a rolling roadblock near a hill or curve, where should you stop?",
[
"On the crest",
"After the curve",
"Inside the curve",
"Before the hill or curve"
],
3,
"If stopping during a roadblock, stop before the hill/curve.",
"ETC-105 (PDF page 161)"
],
[
"What does a snatch block do?",
[
"Changes the pulling direction of the winch when space is tight",
"Holds cones",
"Stops the cable from snapping",
"Blocks traffic"
],
0,
"A snatch block redirects the pull and must be tied to a solid anchor.",
"IM-103 (PDF page 207)"
],
[
"Where should tapers NOT be placed near hills or curves?",
[
"On the shoulder",
"Before the hill",
"On a straight section",
"Across a hill or within a curve"
],
3,
"Avoid tapers across hills or in curves; motorists should see the whole taper.",
"ETC-105 (PDF page 162)"
],
[
"Can the sand truck be used to push vehicles or for ETC?",
[
"Yes, any time",
"Only for small cars",
"No, call for backup",
"Only at night"
],
2,
"Never use the sand truck to push vehicles or for ETC.",
"VE-106 (PDF page 82)"
],
[
"Which ranks higher: debris in a travel lane or a disabled vehicle?",
[
"Debris in a travel lane",
"They're equal",
"Disabled vehicle",
"Neither"
],
0,
"Debris in a lane is #6; disabled vehicle is #7.",
"IM-101 (PDF page 190)"
],
[
"Which region uses the P4xx call sign series?",
[
"Triangle",
"Western Mountains",
"Southeast Coastal",
"Triad"
],
1,
"Western Mountains uses P4xx with base TMC or Mountain.",
"VE-103 (PDF page 66)"
],
[
"What does Signal 18 mean?",
[
"Request for radio repair",
"Accident/incident involving hazardous material",
"Daily accident summary",
"Aircraft crash"
],
1,
"Signal 18 is a HazMat accident or incident.",
"VE-103 (PDF page 71)"
],
[
"What is HazMat CLASS 1?",
[
"Corrosives",
"Radioactive materials",
"Explosives",
"Flammable liquids"
],
2,
"Class 1 is explosives.",
"IM-106 (PDF page 222)"
],
[
"In the ERG, which pages contain the Response Guides?",
[
"White pages",
"Orange pages",
"Blue pages",
"Yellow pages"
],
1,
"Orange pages contain the Response Guides.",
"IM-106 (PDF page 226)"
],
[
"How close to the incident should a rolling roadblock begin?",
[
"No less than 1/2 mile away",
"100 feet away",
"5 miles away",
"Right at the incident"
],
0,
"Rolling roadblocks start no less than 1/2 mile from the incident.",
"ETC-103 (PDF page 149)"
],
[
"How often must IMAP personnel renew their certification after their first full year of service?",
[
"Every 5 years",
"Every 3 years",
"Every year",
"Every 2 years"
],
3,
"In-service training: certification is renewed every two years after the first full year.",
"Publication Info (intro page ii)"
],
[
"How many cones does a standard double center lane closure use?",
[
"At least 18",
"At least 19",
"At least 20",
"At least 27"
],
2,
"Double center = 20 cones over 11 skips.",
"ETC-106 (PDF page 168)"
],
[
"What can a motorist dial if they need help after being dropped off?",
[
"411",
"*DOT",
"511",
"*HP"
],
3,
"Motorists may dial *HP for assistance after drop-off.",
"MA-103 (PDF page 110)"
],
[
"When should a HazMat detour route be planned?",
[
"Through the HazMat area for speed",
"Only after the crews leave",
"So it does NOT pass through any part of the HazMat area",
"Never"
],
2,
"Coordinate a detour that avoids the HazMat area entirely.",
"IM-106 (PDF page 225)"
],
[
"How much hose does the air hose reel spool out?",
[
"Up to 10 feet",
"Up to 50 feet",
"Up to 30 feet",
"Up to 100 feet"
],
2,
"The reel spools out up to 30 feet of hose.",
"VE-102 (PDF page 56)"
],
[
"Why let the spreader engine run out of fuel at shutdown?",
[
"It's required by law",
"To keep fuel from gelling between uses",
"To save fuel",
"To clean the auger"
],
1,
"Running it dry prevents fuel from gelling.",
"VE-106 (PDF page 83)"
],
[
"What should a backup unit do first when called?",
[
"Call the supervisor first",
"Acknowledge the call and give an ETA",
"Go straight to the scene silently",
"Wait for TMC to call again"
],
1,
"Backup units acknowledge the call and provide an ETA.",
"COM-102 (PDF page 29)"
],
[
"Where are wood beam wheel chocks placed for an overturned vehicle?",
[
"In the travel lane",
"Behind the IMAP truck",
"Where its tires will land once it's upright",
"Under the roof"
],
2,
"Place them where the tires will land so it doesn't roll after being up-righted.",
"VE-102 (PDF page 61)"
],
[
"Why avoid spraying water on some Volkswagen engine fires?",
[
"It's against the law",
"Their magnesium engine blocks may explode with water",
"Water is too slow",
"Water damages paint"
],
1,
"VW magnesium engine blocks may explode if sprayed with water.",
"IM-105 (PDF page 218)"
],
[
"What does 10-41 mean?",
[
"Beginning tour of duty",
"Abandoned vehicle",
"Collision",
"Ending tour of duty"
],
0,
"10-41 is beginning tour of duty.",
"VE-103 (PDF page 67)"
],
[
"When should emergency lights be activated?",
[
"When the incident is in sight or you hit the backup it caused",
"Only after you park",
"Only at night",
"When you leave headquarters"
],
0,
"Turn on all lights once the incident or its backup is in sight.",
"ETC-100 (PDF page 124)"
],
[
"What must you get before plugging a motorist's tire?",
[
"TMC's approval",
"A wrecker on scene",
"The motorist's approval",
"A supervisor on scene"
],
2,
"Receive the motorist's approval before using a tire plug.",
"MA-100 (PDF page 98)"
],
[
"What should you always do when diverting traffic to the shoulder?",
[
"Remove all cones",
"Call for a backup IMAP unit",
"Turn off your lights",
"Do it alone"
],
1,
"Call for a backup unit whenever diverting traffic.",
"ETC-104 (PDF page 159)"
],
[
"When exiting the truck, how far should you first open the door?",
[
"Halfway",
"All the way",
"Don't open it; exit the passenger side",
"To the 1st latch"
],
3,
"Crack the door to the 1st latch, then double-check the mirror.",
"ETC-100 (PDF page 128)"
],
[
"Where should flares NOT be placed?",
[
"In grass or near flammable surfaces/fluids",
"Behind cones",
"In a closed lane",
"On the paved shoulder"
],
0,
"Don't place flares in grass or near flammable surfaces or fluids.",
"VE-102 (PDF page 59)"
],
[
"If debris removal will take 15+ minutes, what should you use?",
[
"Motorist cooperation",
"A temporary lane closure",
"Nothing extra",
"Just the arrow board"
],
1,
"Use a temporary lane closure if debris removal takes 15+ minutes.",
"IM-104 (PDF page 211)"
],
[
"If a winch cable could snap into traffic, what should you do?",
[
"Wait for night",
"Turn on hazards only",
"Keep going",
"Briefly stop traffic while the winch is in use"
],
3,
"If the cable could snap into traffic, briefly stop traffic.",
"IM-103 (PDF page 209)"
],
[
"During a tire change, when do you loosen the lug nuts?",
[
"With the tire still touching the ground",
"Before placing chocks",
"After removing the tire",
"After the tire is fully raised"
],
0,
"Raise slightly, set stands, then loosen (don't remove) lugs while the tire touches the ground.",
"MA-100 (PDF page 102)"
],
[
"When removing debris from a rock or landslide, what PPE should you wear?",
[
"Only a vest",
"Nothing extra",
"A hard hat",
"Knee pads"
],
2,
"Wear a hard hat in a rock/landslide area because more debris may fall.",
"IM-104 (PDF page 212)"
],
[
"From which side should you approach a lead motorist?",
[
"The back bumper",
"The front",
"The open lane side",
"The side furthest from open travel lanes"
],
3,
"Approach lead motorists on the side away from open lanes.",
"ETC-104 (PDF page 155)"
],
[
"In a multi-lane closure, which lane should the IMAP truck park in?",
[
"The open lane",
"The blocked lane closest to the open lanes",
"The lane nearest the shoulder",
"On the shoulder"
],
1,
"Park in the blocked lane closest to the available travel lanes.",
"ETC-102 (PDF page 145)"
],
[
"Who operates local 911 communication centers that dispatch Fire and EMS?",
[
"NCDOT Maintenance",
"Towing & Recovery",
"The TMC",
"Local/Municipal Law Enforcement"
],
3,
"Local law enforcement operates the local 911 comm centers.",
"COM-101 (PDF page 24)"
],
[
"When should a tire plug NEVER be used?",
[
"If the hole is small",
"If the motorist agrees",
"On a passenger car",
"If the tire's sidewall is damaged"
],
3,
"Never plug a tire with a damaged sidewall.",
"MA-100 (PDF page 98)"
],
[
"How far before the debris should you position your truck?",
[
"About 200 feet",
"About 5 feet",
"About 40 feet",
"Right beside it"
],
2,
"Position the vehicle about 40 ft before the debris.",
"IM-104 (PDF page 211)"
],
[
"When placing a standard closure, what goes down first?",
[
"The cone nearest the truck",
"The buffer, starting at the truck",
"The taper, starting at the shoulder",
"Flares"
],
2,
"Place the 4-cone taper first, from the shoulder to the skip, then the buffer.",
"ETC-102 (PDF page 142)"
],
[
"What should you do about a procedure that is beyond your level of training?",
[
"Try it carefully",
"Do it only at night",
"Attempt it if no one is watching",
"Don't attempt it"
],
3,
"Do not attempt any procedure beyond your level of training.",
"GE-100 (PDF page 9)"
],
[
"Which NC law allows IMAP to drive on the shoulder to reach an incident?",
[
"GS 20-161",
"GS 20-168",
"GS 136-18",
"GS 14-223"
],
1,
"IMAP may drive on the shoulder to access a scene under GS 20-168.",
"VE-104 (PDF page 75)"
],
[
"For a HazMat incident, how do you decide your parking distance?",
[
"Always 100 feet",
"Park as close as possible",
"Ask the motorist",
"Use the Emergency Response Guidebook (ERG)"
],
3,
"Use the ERG to determine safest parking distance.",
"ETC-100 (PDF page 122)"
],
[
"If your region has no TMC dispatch, what must a motorist complete before riding?",
[
"An insurance form",
"Nothing",
"A police report",
"A Rider Agreement form"
],
3,
"Without TMC, motorists sign a Rider Agreement form first.",
"MA-103 (PDF page 110)"
],
[
"Why notify TMC whenever ramps are closed?",
[
"So DMS can be activated",
"So they can call the media",
"It's not required",
"So they can send a wrecker"
],
0,
"Notify TMC so DMS can warn motorists.",
"ETC-107 (PDF page 175)"
],
[
"What is the \"shock bracket\" good for?",
[
"Attaching jumper cables",
"Hooking a tow strap",
"A solid place to put a jack, especially the bottle jack",
"Storing lug nuts"
],
2,
"Each tire's shock bracket near the axle is a solid jack point.",
"MA-100 (PDF page 100)"
],
[
"How long does a fire extinguisher spray?",
[
"About 5 minutes",
"Less than 30 seconds",
"About 2 minutes",
"Until the fire is out"
],
1,
"Extinguishers give under 30 seconds of spray; use only on small fires.",
"IM-105 (PDF page 217)"
],
[
"What position should the plow be in when the sand truck is not in use?",
[
"Raised",
"Angled left",
"Removed",
"Lowered"
],
3,
"Never leave the plow raised when not in use.",
"VE-106 (PDF page 83)"
],
[
"You're handling one activity point and see another that needs help. What should you do?",
[
"Call for backup so both are handled",
"Ask a motorist to help",
"Leave your point and go handle the new one",
"Ignore the new one"
],
0,
"Don't abandon one activity point for another; call for backup.",
"COM-102 (PDF page 28)"
],
[
"In P/P/D, what does DRAG mean?",
[
"Using hooks/chains to move an object or vehicle NOT being operated",
"Moving a vehicle the motorist is driving",
"Carrying debris by hand",
"Using the push bumper"
],
0,
"DRAG moves an object or vehicle that no one is operating.",
"IM-102 (PDF page 193)"
]
];
