#!/usr/bin/env python3
"""Writes episode.json for the LUMEN video essay "DOOM: The Case for the Perfect Tyrant".
Paper-collage (Vox-style) graphics for the argument, two-colour ink-monoprint plates for the story.
The plates are painted by ink/doom_ink.py into plates/.  Usage: python3 explainer/episodes/doom-the-perfect-tyrant/build.py"""
import json
import os

RED, YEL, INK, CREAM, GREEN = "#d23a2e", "#ffd23f", "#1d1b19", "#f4ecdc", "#2e5634"
PALE_GREEN = "#b9cdb0"


def el(id, type, x, y, i=0, d=0.3, out=None, **kw):
    e = {"id": id, "type": type, "x": x, "y": y, "in": i, "d": d, **kw}
    if out is not None:
        e["out"] = out
    return e


def hl(id, text, x, y, size=34, i=0, d=0.3, out=None, card=True, **kw):
    return el(id, "hl", x, y, i, d, out, text=text, size=size, card=card, anim=kw.pop("anim", "rise"), **kw)


def head(id, text, x, y, size=60, i=0, d=0.3, out=None, bg=INK, color=CREAM, **kw):
    return el(id, "headline", x, y, i, d, out, text=text, size=size, bg=bg, color=color, anim=kw.pop("anim", "pop"), sfx=kw.pop("sfx", "thump"), vol=0.3, **kw)


def scr(id, kind, x, y, w=200, h=80, i=0, d=0.8, out=None, **kw):
    return el(id, "scrib", x, y, i, d, out, kind=kind, w=w, h=h, anim="none", sfx="marker", vol=0.8, **kw)


def sheet(id, x, y, i=0, d=0.3, out=None, **kw):
    return el(id, "sheet", x, y, i, d, out, anim=kw.pop("anim", "rise"), sfx="paper", vol=0.7, **kw)


def cut(id, x, y, name, role, face, color, i=0, d=0.3, out=None, w=230, h=280, rot=0, **kw):
    return el(id, "cut", x, y, i, d, out, who="none", face=face, name=name, role=role, color=color, w=w, h=h, rot=rot,
              anim=kw.pop("anim", "drop"), sfx="paper", vol=0.7, **kw)


def plate(name, i=0, d=0.0, out=None, **kw):
    """A full-bleed ink plate (slightly oversized so the camera drift never shows an edge)."""
    return el("ink-" + name + str(i), "photo", 640, 360, i, d, out, src=f"plates/{name}.jpg", w=1360, h=765, sepia=False, frame=False,
              anim=kw.pop("anim", "fade"), **kw)


def cite(text, i=0, d=0.8):
    return {"id": "src" + str(i), "type": "cite", "x": 0, "y": 0, "text": text, "in": i, "d": d, "anim": "none"}


def scene(id, pal, els, lines, zoom=(1.0, 1.05), pan=((0, 0), (16, -6)), **bg):
    return {"type": "scene", "id": id, "bg": {"kind": "paperc", "pal": pal, **bg}, "cam": {"zoom": list(zoom), "pan": [list(pan[0]), list(pan[1])]},
            "els": els, "lines": lines}


def ink(id, name, lines, extra=(), zoom=(1.0, 1.07), pan=((0, 0), (-14, -6))):
    return scene(id, "night", [plate(name)] + list(extra), lines, zoom=zoom, pan=pan, scraps=0)


def chapter(n, kicker, title, sub, color=RED, pal="cream"):
    return {"type": "card", "id": f"ch{n}", "style": "cchapter", "num": n, "kicker": kicker, "title": title, "sub": sub, "color": color,
            "pal": pal, "dur": 4.2, "sfx": "chime"}


def quote(id, text, by, dur=6.5, size=44, hcolor=GREEN):
    return {"type": "card", "id": id, "style": "cquote", "text": text, "by": by, "dur": dur, "size": size, "hcolor": hcolor, "sfx": "thump"}


def L(text, who=None, **kw):
    d = {"text": text, **kw}
    if who:
        d["who"] = who
    return d


def beat(dur=1.4, sfx="whoosh"):
    return {"text": "", "dur": dur, "sfx": sfx}


# invented face parameters for the paper cut-outs (generic drawings, not likenesses)
LEE = {"hair": "swept", "hairC": "grey", "glasses": 1, "mous": 1, "brow": 0.2, "eyes": "calm", "coat": "#2f3a52", "tie": "none", "face": 1.0, "mouth": 0.4}
KIRBY = {"hair": "short", "hairC": "dark", "brow": -0.3, "eyes": "narrow", "coat": "#3a3a3a", "tie": "none", "face": 1.08, "mouth": 0.1, "jaw": 1.2}
PLATO = {"hair": "curly", "hairC": "white", "beard": "full", "beardC": "white", "brow": 0.2, "eyes": "calm", "coat": "#d9d0bd", "tie": "none", "face": 1.0}
HOBBES = {"hair": "long", "hairC": "white", "mous": 1, "brow": 0.1, "eyes": "calm", "coat": "#232323", "tie": "collar", "face": 1.0}
SCHMITT = {"hair": "flat", "hairC": "dark", "brow": -0.4, "eyes": "narrow", "coat": "#2b2b2e", "tie": "cravat", "face": 0.96, "mouth": -0.2}
POPPER = {"hair": "bald", "hairC": "grey", "brow": 0.3, "eyes": "soft", "coat": "#4a4740", "tie": "bow", "face": 1.02, "mouth": 0.1}

seq = []

# ======================= cold open =======================
seq.append(ink("open-throne", "throne", [
    L("Imagine a country where nobody is hungry. Where the streets are safe at night, the hospitals are free, and the trains really do run on time."),
    L("Now imagine the price. One man decides everything. You cannot vote him out. You cannot criticise him. And he wears an iron mask."),
    L("For more than sixty years, Marvel Comics has been running this thought experiment. Its name is Doctor Doom."),
], zoom=(1.08, 1.0)))

seq.append(scene("open-question", "cream", [
    head("q", "IF ONE MAN COULD END WAR,\nHUNGER AND DISEASE...", 640, 230, size=46, i=0),
    hl("q2", "...would you trade him [[your freedom]] for it?", 640, 420, size=40, i=1),
    scr("u", "underline", 640, 450, w=520, i=1, d=2.4),
    hl("q3", "Doom says [[yes]]. He has said it since 1962.", 640, 590, size=28, i=2, card="#e7e2d3"),
], [
    L("That is the question at the heart of the character. If one brilliant person could end war, hunger and disease, would you hand him your freedom in exchange?"),
    L("Doom's answer has been the same since 1962. Yes. Obviously. And give it to him now."),
    L("So let's take him seriously. Where he came from, what he believes, what real philosophers and real research say about rulers like him, and why the comics keep proving him wrong."),
], zoom=(1.0, 1.05)))

seq.append({"type": "card", "id": "title", "style": "ctitle", "kicker": "A LUMEN video essay", "title": "DOOM", "sub": "The case for the perfect tyrant",
            "by": "Victor von Doom, Marvel Comics, 1962 to today", "dur": 6.0, "sfx": "swell"})

# ======================= part 1: the mask =======================
seq.append(chapter(1, "Part one", "Death in\nan iron mask", "New York, 1962", color=GREEN))

seq.append(scene("p1-creators", "cream", [
    cut("lee", 290, 330, "Stan Lee", "writer, editor", LEE, "#a3b8c9", rot=-3),
    cut("kirby", 590, 340, "Jack Kirby", "artist, co-plotter", KIRBY, "#c9b893", d=1.6, rot=2),
    sheet("ff5", 980, 340, w=340, h=440, kind="clip", kicker="APRIL 1962", head="FANTASTIC FOUR\n#5", text="Prisoners of\n[[Doctor Doom]]!", fill=5, rot=3, i=1, tape=True),
    cite("Fantastic Four #5, cover date July 1962"),
], [
    L("Doom first appears in Fantastic Four number five, on newsstands in April 1962. He is created by the writer and editor Stan Lee and the artist Jack Kirby."),
    L("Lee said he chose the name because it was eloquent in its simplicity, and magnificent in its implied menace."),
    L("Kirby, a Second World War infantry veteran, had something older in mind."),
]))

seq.append(ink("p1-death", "kirby", [
    L("In a 1987 interview, Kirby said Doom was the classic conception of Death. The armour and the hood came from that idea, and from the old story of the Man in the Iron Mask."),
    L("He is not a bank robber or a gangster. From the start he is a monarch, with a castle, a country, and diplomatic immunity."),
], extra=[hl("k", "\"the classic conception of [[Death]]\"", 640, 640, size=30, i=0, d=1.2, by="Jack Kirby, interview, 1987")]))

seq.append(scene("p1-scar", "news", [
    hl("a", "The injury: [[a cut on his chin]].", 640, 170, size=38, i=0),
    hl("b", "The response: [[a mask for the rest of his life]].", 640, 330, size=38, i=1),
    scr("arr", "arrow", 360, 200, w=0, x2=0, y2=110, i=1, d=0.2),
    hl("c", "\"He gets a cut on his chin!\"", 640, 520, size=32, i=2, card="#f7e9a3", by="Jack Kirby, 1992"),
    cite("Kirby interviews, 1987 and 1992; origin in Fantastic Four Annual #2 (1964)"),
], [
    L("And then there is the face. In later interviews Kirby said that the accident which scarred Doom left him with almost nothing. A small cut on his chin."),
    L("Doom's own perfectionism did the rest. A man who could not bear one flaw decided to hide his entire face, forever."),
    L("Remember that small scar. It is the key to everything that follows."),
]))

seq.append(ink("p1-mask", "mask", [
    L("Doom refers to himself in the third person. Doom does not ask. Doom decrees."),
    L("The mask turns a man into an institution. And that is exactly what he wants to be."),
], zoom=(1.0, 1.1)))

# ======================= part 2: the boy =======================
seq.append(chapter(2, "Part two", "The boy from\nthe camp", "Latveria, a generation earlier", color=RED))

seq.append(ink("p2-village", "village", [
    L("The full origin arrives in 1964, and is retold many times, most fully in Ed Brubaker's Books of Doom in 2005."),
    L("Victor von Doom is born to a Romani family in Latveria, a small, invented kingdom in the mountains of Eastern Europe, ruled by a cruel baron."),
    L("His people are outsiders. They are moved on, distrusted and policed. The first thing the boy learns about power is what it feels like to have none."),
]))

seq.append(ink("p2-witch", "witch", [
    L("His mother, Cynthia, is a sorceress. Trying to protect her people, she bargains with a demon, Mephisto, and dies when Victor is still a baby."),
    L("Doom will spend his life believing her soul is trapped in hell, and that he alone is clever enough to get it back."),
]))

seq.append(ink("p2-flight", "flight", [
    L("His father, Werner, is a healer. When he cannot save the baron's dying wife, he is hunted. He flees into the mountains with his son, and freezes to death shielding him from the snow."),
    L("So before he is ten, Victor has learned two lessons. The world is run by fools with power. And love, on its own, cannot keep anyone alive."),
]))

seq.append(scene("p2-lessons", "sage", [
    sheet("s", 640, 360, w=640, h=480, kind="note", kicker="WHAT VICTOR LEARNED", head="Lesson 1", text="Those in charge are [[cruel]]\nand [[incompetent]].\n\nLesson 2\nGoodness without power\n[[cannot protect anyone]].", fill=0, pre=0, size=28, rot=-1, tape=True, font="body"),
    scr("c", "circle", 640, 420, w=560, h=120, i=2, d=0.2, label="so: I must rule", ly=110, lx=120),
], [
    L("Put those two lessons together and you get the whole of Doom's politics in one sentence."),
    L("The people in charge are cruel and incompetent. Goodness without power protects no one."),
    L("Therefore, the only safe world is one ruled by someone who is both good and powerful. And he knows exactly who that should be."),
]))

seq.append(ink("p2-college", "college", [
    L("A brilliant teenager, he wins a scholarship to a university in America. There he meets the only student who might be his equal, a lanky young scientist named Reed Richards."),
    L("Victor is building a machine to reach the realm of the dead and speak to his mother. Reed looks at the equations and warns him that one of them is wrong."),
]))

seq.append(ink("p2-blast", "blast", [
    L("Victor refuses to listen. The machine explodes."),
    L("He is expelled, and he blames Reed for the rest of his life. Not because Reed caused the accident, but because Reed was right."),
], zoom=(1.0, 1.1)))

seq.append(ink("p2-tibet", "tibet", [
    L("He wanders to the Himalayas, where a hidden order of monks takes him in. With their help, he forges a suit of armour and a mask."),
]))

seq.append(ink("p2-forge", "forge", [
    L("In John Byrne's version from the 1980s, the scar was tiny. Victor puts the mask on while the metal is still glowing, and it is the hot iron that ruins his face."),
    L("It is a perfect image of the character. Doom is wounded far more by his own refusal to wait than by anything the world did to him."),
], zoom=(1.0, 1.08)))

# ======================= part 3: latveria =======================
seq.append(chapter(3, "Part three", "The happiest\ndictatorship", "Latveria, under Doom", color=GREEN, pal="sage"))

seq.append(ink("p3-latveria", "latveria", [
    L("Doom returns home, overthrows the baron and makes himself king. And here is where the character becomes genuinely unsettling."),
    L("Because in most stories, Latveria works."),
]))

seq.append(scene("p3-interlude", "cream", [
    sheet("s", 360, 360, w=420, h=520, kind="clip", kicker="FANTASTIC FOUR #258, 1983", head="A DAY IN\nLATVERIA", text="No beggars.\nNo crime.\n[[Statues of Doom\nin every square.]]", fill=6, rot=-2, tape=True),
    hl("a", "Clean streets. Full shops.", 870, 180, size=30, i=1),
    hl("b", "Robot guards [[on every corner]].", 870, 300, size=30, i=1, d=2.5),
    hl("c", "Citizens who are [[grateful]]...", 870, 430, size=30, i=2),
    hl("d", "...and [[afraid]].", 870, 530, size=30, i=2, d=2.2, hcolor="#f2a1a1"),
    cite("John Byrne, 'Interlude', Fantastic Four #258 (1983)"),
], [
    L("In 1983, John Byrne devoted a whole issue to an ordinary day in Doom's kingdom. There are no beggars, and no crime. The shops are full, and the people seem content."),
    L("There are also robot guards on every corner, and a statue of Doom in every square."),
    L("The citizens are grateful, and they are terrified. Both things are true at once, and the comic does not let you forget either one."),
]))

seq.append(scene("p3-bast", "news", [
    hl("a", "He wishes the [[best for humanity]]...", 640, 230, size=40, i=0),
    hl("b", "...but believes only [[his own rule]] can deliver it.", 640, 380, size=40, i=1, hcolor="#f2a1a1"),
    hl("c", "The panther goddess Bast, judging Doom", 640, 540, size=22, i=1, d=2.5, card="#e7e2d3"),
    cite("Jonathan Maberry, Doomwar (2010)"),
], [
    L("Even the gods agree on this point. In the 2010 story Doomwar, the panther goddess Bast looks into Doom's heart."),
    L("Her verdict: he genuinely wishes the best for humanity. He simply believes that only his own rule can deliver it."),
    L("That is what makes him different from most villains. He is not lying about his motives. He means it."),
]))

seq.append(ink("p3-world", "world", [
    L("In 2025, Marvel took the idea to its limit. In Ryan North's One World Under Doom, Doom simply announces that he now rules the entire planet."),
]))

seq.append(scene("p3-rules", "cream", [
    head("h", "PAX VICTORIS", 640, 130, size=56, i=0, bg=GREEN),
    sheet("r1", 400, 400, w=420, h=360, kind="page", kicker="RULE ONE", head="NO WAR", text="No nation may make\nwar on [[any other]].", fill=3, rot=-2, i=1),
    sheet("r2", 880, 400, w=420, h=360, kind="page", kicker="RULE TWO", head="HEALTH & SCHOOL", text="[[Free healthcare]].\n[[Free education]],\nto the highest level.", fill=3, rot=2, i=2),
    el("st", "stampc", 640, 610, 3, 0.2, text="OR ELSE", size=40, rot=-6, color=RED, anim="none", sfx="thump"),
    cite("Ryan North and R.B. Silva, One World Under Doom #1 (2025)"),
], [
    L("Every country can keep its own government, on two conditions."),
    L("First, no nation may go to war against any other. Every country becomes a province of Latveria."),
    L("Second, every government must provide free healthcare, and free education up to the highest level."),
    L("Anyone who refuses meets his robot army. It is, as one reviewer put it, suspiciously good policy."),
]))

seq.append(scene("p3-north", "sage", [
    hl("q", "\"the dangerous [[anti-democratic fantasy]]\"\nof one perfect ruler", 640, 300, size=38, i=0, by="Ryan North, writer of One World Under Doom, 2025"),
    scr("b", "box", 640, 300, w=820, h=200, i=1, d=0.3),
], [
    L("North was clear about what he was doing. He said the series was about the dangerous anti-democratic fantasy that one perfect person should simply be in charge."),
    L("The comic makes the fantasy as attractive as possible, and then asks you to notice how attractive you found it."),
]))

seq.append(quote("q-dream", "Only [[Doom]] dares to dream!\nAll others serve!", "Doctor Doom, Iron Man #102 (1977)", dur=5.8))

# ======================= part 4: the philosophy =======================
seq.append(chapter(4, "Part four", "The philosophers\nbehind the mask", "Plato, Hobbes, Schmitt", color=RED))

seq.append(scene("p4-plato", "cream", [
    cut("pl", 280, 330, "Plato", "c. 375 BC", PLATO, "#d9c9a3", rot=-2),
    hl("a", "Until [[philosophers rule as kings]],\ncities will have no rest from their troubles.", 800, 230, size=30, i=1, by="Plato, Republic, Book V (paraphrased)"),
    hl("b", "Doom: a [[scientist-king]]", 800, 480, size=36, i=2, card="#f7e9a3"),
    cite("Plato, Republic, Book V, 473c-d"),
], [
    L("Doom's political philosophy is very old. Around 375 BC, Plato argued in the Republic that cities would never be free of trouble until philosophers became kings."),
    L("Rule, for Plato, is a skill, like medicine or navigation. You would not let passengers vote on how to steer a ship. You would let the navigator steer."),
    L("Doom is Plato's philosopher king with a doctorate in physics. The smartest person in the room, so the person who should be in charge."),
]))

seq.append(scene("p4-hobbes", "news", [
    cut("hb", 280, 330, "Thomas Hobbes", "Leviathan, 1651", HOBBES, "#b9a6a0", rot=2),
    hl("a", "Without a sovereign, life is\n\"[[solitary, poor, nasty, brutish, and short]]\"", 820, 230, size=28, i=0, d=1.0, by="Thomas Hobbes, Leviathan (1651)"),
    hl("b", "Order first. [[Freedom later]].", 820, 470, size=36, i=1, card="#f7e9a3"),
    cite("Thomas Hobbes, Leviathan, ch. 13 (1651)"),
], [
    L("The second ancestor is Thomas Hobbes. Writing after the English Civil War, he argued that without an overwhelming sovereign, human life would be solitary, poor, nasty, brutish, and short."),
    L("Doom's childhood is basically a Hobbesian state of nature: a cruel baron, hunted families, a father dead in the snow. His answer is Hobbes's answer. Order first. Freedom later, if ever."),
]))

seq.append(scene("p4-schmitt", "cream", [
    cut("cs", 280, 330, "Carl Schmitt", "Political Theology, 1922", SCHMITT, "#9fb0c8", rot=-2),
    hl("a", "\"Sovereign is he who\n[[decides on the exception]].\"", 820, 220, size=36, i=0, by="Carl Schmitt, Political Theology (1922)"),
    sheet("n", 830, 480, w=480, h=200, kind="note", head="Doom's permanent emergency", text="Reed. Mephisto. Invaders.\nThe threat [[never ends]].", fill=0, pre=0, size=22, i=1, rot=2, font="body"),
    cite("Neal Curtis, Sovereignty and Superheroes (2016)"),
], [
    L("The third is darker. The German jurist Carl Schmitt, who later joined the Nazi party, wrote in 1922 that the sovereign is whoever decides when the normal rules are suspended."),
    L("The scholar Neal Curtis uses Schmitt to read Doom. His authority depends on a permanent state of emergency. There is always another invader, another demon, another Reed Richards."),
    L("And as long as the emergency never ends, neither does his right to rule."),
]))

seq.append(scene("p4-honour", "sage", [
    hl("a", "\"insufferably pompous\"", 640, 210, size=40, i=0),
    hl("b", "but he \"[[always kept his word]]\"", 640, 340, size=40, i=1),
    hl("c", "Sean Howe, Marvel Comics: The Untold Story (2012)", 640, 460, size=20, i=1, d=1.5, card="#e7e2d3"),
    scr("ul", "underline", 640, 370, w=520, i=2, d=0.3, color=GREEN),
], [
    L("But Doom is not a simple fascist, and that is why readers love him. He has a code."),
    L("The historian Sean Howe describes him as insufferably pompous, but notes that he always kept his word. He repays his debts. He protects his people. He despises cheats."),
    L("Doom is what an authoritarian looks like when he truly believes his own propaganda, and is mostly competent at it. That is the most persuasive version of the argument. It is also the most dangerous."),
]))

# ======================= part 5: the real world =======================
seq.append(chapter(5, "Part five", "What the evidence\nsays", "Real rulers, real research", color=GREEN, pal="news"))

seq.append(scene("p5-easterly", "cream", [
    head("h", "DO BENEVOLENT AUTOCRATS EXIST?", 640, 110, size=40, i=0),
    el("dots", "dots", 360, 400, 1, 0.3, n=40, cols=8, size=16, gap=34, color="#8c877e", alt=6, altColor=GREEN, anim="pop"),
    hl("a", "A few autocracies [[grow fast]].", 880, 300, size=30, i=1),
    hl("b", "Many more [[crash]].", 880, 400, size=30, i=2, hcolor="#f2a1a1"),
    hl("c", "Autocracy is a [[lottery]], not a strategy.", 880, 520, size=30, i=3, card="#f7e9a3"),
    cite("William Easterly, 'Benevolent Autocrats', NYU DRI Working Paper 76 (2011)"),
], [
    L("Does the real world contain any Dooms? Economists have tested the idea directly."),
    L("In a 2011 study, the economist William Easterly looked at growth under autocrats. A handful of autocratic countries did grow very fast, and they get all the attention."),
    L("But autocracies also produced most of the worst collapses. Growth swung wildly within a single leader's rule, and leaders explained much less of it than we like to believe."),
    L("His conclusion: the evidence does not support the idea of the benevolent autocrat. Betting on one is a lottery, not a plan."),
]))

seq.append(scene("p5-sen", "news", [
    hl("a", "No substantial famine has occurred in a\n[[functioning democracy]] with a free press.", 640, 260, size=32, i=0, by="Amartya Sen, Development as Freedom (1999), paraphrased"),
    hl("b", "Bad news has to be [[allowed to travel]].", 640, 470, size=34, i=1, card="#f7e9a3"),
    cite("Amartya Sen, Development as Freedom (1999)"),
], [
    L("The Nobel prize winning economist Amartya Sen found something even sharper. No substantial famine has ever happened in a functioning democracy with a free press."),
    L("Not because democrats are wiser, but because bad news can travel, and leaders who ignore it lose their jobs. In a country where criticising the ruler is a crime, the ruler is the last to find out."),
]))

seq.append(scene("p5-brain", "cream", [
    el("br", "brain", 330, 360, 0, 0.3, size=1.6, color="#d4a0a8", anim="pop"),
    hl("a", "Feeling powerful [[dampens]] the brain's\nresponse to other people's actions.", 850, 220, size=28, i=1, by="Hogeveen, Inzlicht & Obhi, J. Exp. Psychology (2014)"),
    hl("b", "\"Power diminishes [[all varieties of empathy]].\"", 850, 460, size=28, i=2, by="Dacher Keltner, UC Berkeley, to NPR (2013)"),
    cite("Hogeveen, Inzlicht & Obhi (2014), 'Power changes how the brain responds to others'"),
], [
    L("Psychology adds a further problem. Even a good ruler may not stay good."),
    L("In a 2014 experiment, Sukhvinder Obhi and colleagues made volunteers feel powerful or powerless, then measured the brain's mirror system as they watched someone else's hand move."),
    L("The powerful group showed much weaker resonance. Feeling powerful turned down the circuitry we use to understand other people."),
    L("The psychologist Dacher Keltner sums it up bluntly. Power diminishes all varieties of empathy."),
]))

seq.append(scene("p5-hubris", "sage", [
    sheet("s", 400, 360, w=440, h=520, kind="clip", kicker="BRAIN, 2009", head="HUBRIS\nSYNDROME", text="Excessive [[self-confidence]].\nContempt for [[advice]].\nSpeaking of oneself in\nthe [[third person]].", fill=4, rot=-2, tape=True),
    hl("a", "Sound like [[anyone]]?", 900, 300, size=38, i=2),
    scr("ar", "arrow", 700, 330, w=0, x2=110, y2=-20, i=2, d=0.4),
    cite("David Owen & Jonathan Davidson, 'Hubris syndrome', Brain 132 (2009)"),
], [
    L("In 2009, the physician and former British foreign secretary David Owen and the psychiatrist Jonathan Davidson described what they called hubris syndrome, a pattern they saw in leaders after long periods in power."),
    L("Its symptoms include excessive self-confidence, contempt for the advice of others, a sense of being accountable only to history, and a habit of speaking about oneself in the third person."),
    L("Sound like anyone?"),
]))

seq.append(scene("p5-acton", "news", [
    hl("a", "\"Power tends to corrupt, and\n[[absolute power corrupts absolutely]].\"", 640, 300, size=38, i=0, by="Lord Acton, letter to Bishop Creighton, 1887"),
], [
    L("Lord Acton put it in a single line in 1887. Power tends to corrupt, and absolute power corrupts absolutely."),
    L("Doom is the experiment run on the most talented, most sincere ruler imaginable. So what happens to him?"),
]))

# ======================= part 6: the flaw =======================
seq.append(chapter(6, "Part six", "Every time\nhe wins", "Emperor Doom, Secret Wars, Triumph and Torment", color=RED, pal="news"))

seq.append(ink("p6-empty", "empty", [
    L("The comics have given Doom total victory again and again. And every time, it goes wrong in the same way."),
    L("In the 1987 graphic novel Emperor Doom, by David Michelinie and Bob Hall, he conquers the world with a mind control drug. War, want and sickness disappear. Everyone is happy and productive."),
    L("And Doom is bored. A world that obeys him without question gives him nothing to struggle against, and nothing to prove."),
]))

seq.append(scene("p6-beyonder", "cream", [
    sheet("s", 400, 360, w=430, h=500, kind="clip", kicker="1985", head="SECRET WARS\n#10", text="He steals the power\nof a [[god]].", fill=5, rot=-2, tape=True),
    hl("a", "A thief of [[infinite power]].", 880, 330, size=34, i=0, d=2.0),
    cite("Jim Shooter, Marvel Super Heroes Secret Wars #10-12 (1985)"),
], [
    L("In the original Secret Wars of 1984, Doom steals the power of the Beyonder, a being of almost unlimited power."),
]))
seq.append(quote("q-beyonder", "The Beyonder is dead! Now, the supreme being\nin the universe... is [[Doom]]!", "Doctor Doom, Marvel Super Heroes Secret Wars #10 (1985)", dur=6.4, size=36))
seq.append(scene("p6-beyonder2", "cream", [
    hl("a", "Infinite power.", 640, 220, size=38, i=0),
    hl("b", "Infinite [[suspicion]].", 640, 340, size=38, i=1, hcolor="#f2a1a1"),
    hl("c", "He loses it.", 640, 470, size=38, i=2, card="#f7e9a3"),
], [
    L("Godhood does not calm him. It makes him paranoid. He cannot stop wondering who might take it back, and he cannot stop himself from searching for threats."),
    L("Within a few issues, he has lost it all."),
]))

seq.append(ink("p6-battleworld", "battleworld", [
    L("In 2015, in Jonathan Hickman's Secret Wars, the entire multiverse is collapsing. Doom saves what fragments he can, and stitches them into a single world, Battleworld."),
    L("He becomes God Doom. He is worshipped. He has rewritten history so that he is the saviour, and he has even taken Reed's wife and children as his own."),
]))

seq.append(ink("p6-kneel", "kneel", [
    L("At the very end, Reed Richards finally reaches him. And Doom asks the question he has been running from his whole life."),
    L("You think you could have done better, with this power? Don't you?", who="doom"),
    L("Yes. And we both know it, don't we?", who="reed"),
], zoom=(1.0, 1.08)))

seq.append(quote("q-damn", "Yes. [[Damn you.]]", "Doctor Doom, Secret Wars #9 (2016), Jonathan Hickman and Esad Ribic", dur=5.6, size=60))

seq.append(scene("p6-meaning", "sage", [
    hl("a", "The problem was never\n[[how much power]] Doom had.", 640, 230, size=40, i=0),
    hl("b", "It was [[Doom]].", 640, 420, size=52, i=1, card="#f7e9a3"),
], [
    L("With infinite power, after saving everything there was to save, Doom admits it. The limit on his world was never his power. It was him."),
    L("His pride. His grudge against Reed. The man who could not bear to be told that one of his equations was wrong."),
]))

seq.append(ink("p6-valeria", "valeria", [
    L("There is a darker version. In Mark Waid's Unthinkable, in 2003, Doom sacrifices Valeria, the woman who loved him when he was young, in exchange for demonic power."),
    L("This is the shape of the bargain, drawn as plainly as it can be. Everything soft and human in his life gets traded for strength. And he calls it necessity."),
]))

seq.append(ink("p6-hell", "hell", [
    L("And yet the most loved Doom story of all is about the one person he could not save. In Triumph and Torment, from 1989, by Roger Stern and Mike Mignola, Doom finally goes into hell, with Doctor Strange at his side, to free his mother's soul."),
    L("He wins. She is released. And then he walks back out to his castle and his mask, as if nothing has changed."),
    L("The boy who wanted the power to save the people he loved got it. He just could not stop wanting it once they were safe."),
]))

# ======================= part 7: why we love him =======================
seq.append(chapter(7, "Part seven", "Why we keep\ncheering for him", "And what he's really for", color=GREEN, pal="sage"))

seq.append(scene("p7-popper", "cream", [
    cut("kp", 280, 330, "Karl Popper", "The Open Society, 1945", POPPER, "#c9b893", rot=-2),
    hl("a", "Stop asking \"[[who should rule?]]\"", 820, 200, size=34, i=0),
    hl("b", "Ask: how do we remove bad rulers\n[[without bloodshed]]?", 820, 350, size=32, i=1, by="Karl Popper, The Open Society and Its Enemies (1945), paraphrased"),
    scr("x", "cross", 820, 200, w=420, h=50, i=1, d=0.2),
    cite("Karl Popper, The Open Society and Its Enemies, vol. 1, ch. 7 (1945)"),
], [
    L("The philosopher Karl Popper, writing in exile during the Second World War, argued that Plato had asked the wrong question."),
    L("Who should rule is a trap, because there is no reliable answer. The better question is: how do we remove bad rulers without bloodshed?"),
    L("Doom has a brilliant answer to the first question. He has no answer at all to the second. And no system can depend on its ruler being Doom on his best day, forever."),
]))

seq.append(scene("p7-appeal", "news", [
    hl("a", "Democracy is [[slow]].", 400, 220, size=34, i=0),
    hl("b", "Committees [[argue]].", 400, 330, size=34, i=0, d=1.6),
    hl("c", "Problems [[don't wait]].", 400, 440, size=34, i=0, d=3.2),
    hl("d", "Doom just [[fixes it]].", 880, 330, size=44, i=1, card="#f7e9a3"),
    scr("q", "circle", 880, 330, w=470, h=110, i=2, d=0.3, label="the fantasy", ly=90),
], [
    L("So why do so many readers cheer for him? Because the fantasy is real, and it is tempting."),
    L("Democracy is slow. Committees argue. Problems do not wait. Doom just fixes it."),
    L("Every age has its version of that wish. Doom lets us hold it at a safe distance, in a comic, and watch what it costs."),
]))

seq.append(ink("p7-mirror", "mirror", [
    L("Under all the armour, Doom's story is about something smaller. A boy who saw his parents die, and decided that the only safe thing was to never be weak, never be wrong, and never be told no."),
    L("The scar was small. The mask was a choice. And every kingdom he builds is just a larger mask."),
], zoom=(1.0, 1.06)))

seq.append(scene("outro", "cream", [
    hl("a", "Who would you [[trust]] with this power?", 640, 200, size=36, i=0),
    hl("b", "How would you [[take it back]]?", 640, 320, size=36, i=1),
    hl("c", "Who gets to tell the ruler [[he's wrong]]?", 640, 440, size=36, i=2),
], [
    L("So here are three questions to keep. Who would you trust with this kind of power? How would you take it back if they turned out to be wrong?"),
    L("And who, in their world, is allowed to tell them so?"),
    L("Reed Richards was. Doom never forgave him for it. Maybe that is the whole lesson."),
    beat(2.6, "swell"),
]))

seq.append({"type": "card", "id": "end", "style": "cend", "title": "DOOM", "dur": 26, "credits": [
    "# Written, painted and animated",
    "LUMEN, an original video essay",
    "# Comics discussed",
    "Stan Lee & Jack Kirby, Fantastic Four #5 (1962) and Annual #2 (1964)",
    "John Byrne, Fantastic Four #258, 'Interlude' (1983)",
    "Jim Shooter, Marvel Super Heroes Secret Wars (1984-85)",
    "David Michelinie & Bob Hall, Emperor Doom (1987)",
    "Roger Stern & Mike Mignola, Doctor Strange and Doctor Doom: Triumph and Torment (1989)",
    "Mark Waid & Mike Wieringo, 'Unthinkable', Fantastic Four vol. 3 #66-70 (2003)",
    "Ed Brubaker & Pablo Raimondi, Books of Doom (2005-06)",
    "Jonathan Maberry, Doomwar (2010)",
    "Jonathan Hickman & Esad Ribic, Secret Wars (2015-16)",
    "Ryan North & R.B. Silva, One World Under Doom (2025)",
    "# Philosophy",
    "Plato, Republic, Book V; Thomas Hobbes, Leviathan (1651)",
    "Carl Schmitt, Political Theology (1922)",
    "Karl Popper, The Open Society and Its Enemies (1945)",
    "Lord Acton, letter to Mandell Creighton (1887)",
    "# Research",
    "William Easterly, 'Benevolent Autocrats', NYU DRI WP 76 (2011)",
    "Amartya Sen, Development as Freedom (1999)",
    "Hogeveen, Inzlicht & Obhi, J. Exp. Psychology: General (2014)",
    "Dacher Keltner, interview with NPR (2013)",
    "David Owen & Jonathan Davidson, 'Hubris syndrome', Brain (2009)",
    "# Criticism and history",
    "Neal Curtis, Sovereignty and Superheroes (2016)",
    "Mark Hibbett, 'Doctor Doom: The Transmedia Supervillain' (UAL)",
    "Sean Howe, Marvel Comics: The Untold Story (2012)",
    "# Made with",
    "Kokoro open-weight voices, an original numpy score,",
    "hand-coded ink monoprints and SVG collage, headless Chromium, ffmpeg",
    "",
    "Original fan commentary. Short quotations are used for criticism and review.",
    "All paintings are original. Not affiliated with or endorsed by Marvel.",
]})

ep = {
    "meta": {
        "show": "LUMEN", "episode": "Video essay", "title": "Doom: The Case for the Perfect Tyrant", "format": "explainer", "look": "collage",
        "category": "Comics: philosophy", "rating": "general",
        "content_note": "Discusses dictatorship, the deaths of the character's parents and a sacrifice in a comic, in stylised ink paintings. Nothing graphic.",
        "music": "collage", "narrator": "narrator", "fps": 30, "gap": 0.42, "captions": False,
        "logline": "An ink-painted video essay on Doctor Doom: his 1962 creation, the Romani boy behind the mask, the 'happy' dictatorship of Latveria, Plato, Hobbes and Schmitt, what real research says about benevolent autocrats and power, and why every time Doom wins, he loses.",
        "source": "Marvel Comics 1962-2025; Plato; Hobbes; Schmitt; Popper; Easterly (2011); Sen (1999); Hogeveen, Inzlicht & Obhi (2014); Owen & Davidson (2009); Curtis (2016); Howe (2012).",
        "disclaimer": "Original fan commentary with original art. Not affiliated with or endorsed by Marvel.",
        "width": 1280, "height": 720,
    },
    "cast": {
        "narrator": {"name": "Narrator", "voice": "am_michael:0.6+bm_george:0.4", "speed": 1.0},
        "doom": {"name": "Doom", "voice": "am_onyx:0.6+bm_george:0.4", "speed": 0.86},
        "reed": {"name": "Reed", "voice": "am_adam:0.5+bm_lewis:0.5", "speed": 0.95},
    },
    "sequence": seq,
}

out = os.path.join(os.path.dirname(os.path.abspath(__file__)), "episode.json")
json.dump(ep, open(out, "w"), indent=1, ensure_ascii=False)
words = sum(len(l.get("text", "").split()) for s in seq if s["type"] == "scene" for l in s["lines"])
print(f"wrote {out}: {len(seq)} segments, {words} words of narration")
