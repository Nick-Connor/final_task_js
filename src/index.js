const weapons = require('./weapon');
const players = require('./player');
const { play } = require('./game');

module.exports = {
  ...weapons,
  ...players,
  play
};
