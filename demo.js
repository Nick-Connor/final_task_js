const {
  Player,
  Warrior,
  Archer,
  Dwarf,
  Demiurge,
  play
} = require('./src');

Player.logger = (message) => console.log(message);

const players = [
  new Warrior(0, 'Алёша Попович'),
  new Archer(4, 'Леголас'),
  new Dwarf(8, 'Гимли'),
  new Demiurge(12, 'Гендальф')
];

const winner = play(players);

if (winner) {
  console.log(`Осталось жизни у победителя: ${winner.life.toFixed(2)}.`);
}
