# 🏆 The Challenge

Think you're good at tic tac toe? Win or draw 5 games in a row and your name goes in the Hall of Fame. Sounds easy.

[![The Challenge on a computer and a phone](public/share.jpg)](https://ashley-pettit.github.io/The-Challenge/)

## Play it

There's nothing to install. [**Play now**](https://ashley-pettit.github.io/The-Challenge/)

1. Press **Accept challenge**. A dice roll decides who goes first.
2. Win or draw. One loss and your streak is gone.
3. Do that 5 times in a row and add your name to the Hall of Fame.

Just want a normal game? Press **or play a regular game** for easy, intermediate, hard or two players.

**Put it on your phone:** open the game, then press **Add to phone** at the bottom.

## Can't win? Ask Claude

Paste one of these into [Claude](https://claude.ai) (or another AI):

- "Teach me how to never lose at tic tac toe, in five simple rules."
- "Read https://github.com/Ashley-Pettit/The-Challenge and tell me how to survive 5 games."

## The other versions

- [TicTacToe](https://ashley-pettit.github.io/TicTacToe/): the original
- [The Boss](https://ashley-pettit.github.io/The-Boss/): win or draw 5 in a row against the hardest computer player

---

# The nerdy bit

> **Spoiler alert:** this explains how the computer plays. Have a game first!

## Yes, it cheats

The first two rounds are fair. From round 3, once the board is filling up, the computer might:

- play twice in one turn
- turn one of your squares into its own

If you lose, you get a "replay" that isn't always what happened, with some helpful advice about where you went wrong.

There's one secret way to make it play fair. It's in the code.

## The normal computer players

- **Easy** mostly plays at random.
- **Intermediate** takes a win, blocks yours, then goes for the centre and corners.
- **Hard** checks every possible game with minimax, so the best you can do is draw.

All of them live in [`src/hooks/useGameLogic.ts`](src/hooks/useGameLogic.ts).

## Run it on your computer

You need [Node.js](https://nodejs.org).

```sh
git clone https://github.com/Ashley-Pettit/The-Challenge.git
cd The-Challenge
npm install
npm run dev
```

Built with React, TypeScript, Vite and Tailwind. The Hall of Fame names are kept in a small Supabase database. Every change to `main` goes live by itself.

The original version, in JavaScript and jQuery, is still in this repo's history.
