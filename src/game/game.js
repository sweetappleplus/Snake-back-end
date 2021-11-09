const { GRID_SIZE } = require("../const/constants")

module.exports = {
  initGame,
  gameLoop,
  getUpdatedVelocity,
}

function initGame() {
  const state = createGameState()
  randomFood(state)
  // randomBonusFood(state) // if you need bonus food, remove comments
  return state
}

function createGameState() {
  return {
    players: [
      {
        pos: {
          x: 3,
          y: 10,
        },
        vel: {
          x: 1,
          y: 0,
        },
        snake: [
          { x: 1, y: 10 },
          { x: 2, y: 10 },
          { x: 3, y: 10 },
        ],
        score: 0,
        bonus_score: 0,
      },
      {
        pos: {
          x: 18,
          y: 10,
        },
        vel: {
          x: 0,
          y: 0,
        },
        snake: [
          // {x: 20, y: 10},
          // {x: 19, y: 10},
          // {x: 18, y: 10},
        ],
        score: 0,
        bonus_score: 0,
      },
    ],
    food: {},
    bonusFood: {},
    gridsize: GRID_SIZE,
  }
}

function gameLoop(state) {
  if (!state) {
    return
  }
  // console.log(state)
  const playerOne = state.players[0]
  const playerTwo = state.players[1]

  playerOne.pos.x += playerOne.vel.x
  playerOne.pos.y += playerOne.vel.y

  playerTwo.pos.x += playerTwo.vel.x
  playerTwo.pos.y += playerTwo.vel.y

  if (
    playerOne.pos.x < 0 ||
    playerOne.pos.x > GRID_SIZE ||
    playerOne.pos.y < 0 ||
    playerOne.pos.y > GRID_SIZE
  ) {
    console.log("Got to the wall, write contract")
    return 2
  }

  if (
    playerTwo.pos.x < 0 ||
    playerTwo.pos.x > GRID_SIZE ||
    playerTwo.pos.y < 0 ||
    playerTwo.pos.y > GRID_SIZE
  ) {
    return 1
  }

  if (state.food.x === playerOne.pos.x && state.food.y === playerOne.pos.y) {
    playerOne.snake.push({ ...playerOne.pos })
    playerOne.pos.x += playerOne.vel.x
    playerOne.pos.y += playerOne.vel.y
    playerOne.score += 1
    randomFood(state)
  }

  if (state.food.x === playerTwo.pos.x && state.food.y === playerTwo.pos.y) {
    playerTwo.snake.push({ ...playerTwo.pos })
    playerTwo.pos.x += playerTwo.vel.x
    playerTwo.pos.y += playerTwo.vel.y
    playerOne.score += 1
    randomFood(state)
  }

  if (
    state.bonusFood.x === playerOne.pos.x &&
    state.bonusFood.y === playerOne.pos.y
  ) {
    playerOne.bonus_score += 1
    randomBonusFood(state)
  }

  if (
    state.bonusFood.x === playerTwo.pos.x &&
    state.bonusFood.y === playerTwo.pos.y
  ) {
    playerTwo.bonus_score += 1
    randomBonusFood(state)
  }

  if (playerOne.vel.x || playerOne.vel.y) {
    for (let cell of playerOne.snake) {
      if (cell.x === playerOne.pos.x && cell.y === playerOne.pos.y) {
        console.log("ate itself, write contract")
        return 2
      }
    }

    playerOne.snake.push({ ...playerOne.pos })
    playerOne.snake.shift()
  }

  if (playerTwo.vel.x || playerTwo.vel.y) {
    for (let cell of playerTwo.snake) {
      if (cell.x === playerTwo.pos.x && cell.y === playerTwo.pos.y) {
        return 1
      }
    }

    playerTwo.snake.push({ ...playerTwo.pos })
    playerTwo.snake.shift()
  }

  return false
}

function randomFood(state) {
  food = {
    x: Math.floor(Math.random() * GRID_SIZE),
    y: Math.floor(Math.random() * GRID_SIZE),
  }

  for (let cell of state.players[0].snake) {
    if (cell.x === food.x && cell.y === food.y) {
      return randomFood(state)
    }
  }

  for (let cell of state.players[1].snake) {
    if (cell.x === food.x && cell.y === food.y) {
      return randomFood(state)
    }
  }

  state.food = food
}

function randomBonusFood(state) {
  bonusFood = {
    x: Math.floor(Math.random() * GRID_SIZE),
    y: Math.floor(Math.random() * GRID_SIZE),
  }

  for (let cell of state.players[0].snake) {
    if (cell.x === bonusFood.x && cell.y === bonusFood.y) {
      return randomBonusFood(state)
    }
  }

  for (let cell of state.players[1].snake) {
    if (cell.x === bonusFood.x && cell.y === bonusFood.y) {
      return randomBonusFood(state)
    }
  }

  state.bonusFood = bonusFood
}

function getUpdatedVelocity(player, keyCode) {
  switch (keyCode) {
    case 37: {
      // left
      if (player.vel.x !== 0) return
      return { x: -1, y: 0 }
    }
    case 38: {
      // down
      if (player.vel.y !== 0) return
      return { x: 0, y: -1 }
    }
    case 39: {
      // right
      if (player.vel.x !== 0) return
      return { x: 1, y: 0 }
    }
    case 40: {
      // up
      if (player.vel.y !== 0) return
      return { x: 0, y: 1 }
    }
  }
}
