const {
  Player,
  Warrior,
  Archer,
  Mage
} = require('../src/player');
const { play } = require('../src/game');

afterEach(() => {
  jest.restoreAllMocks();
  Player.logger = null;
});

describe('Движение и защита', () => {
  test('двигает игрока не дальше скорости', () => {
    const warrior = new Warrior(6, 'Воин');

    warrior.moveLeft(5);
    expect(warrior.position).toBe(4);

    warrior.moveRight(2);
    expect(warrior.position).toBe(6);

    warrior.moveRight(1);
    expect(warrior.position).toBe(7);
  });

  test('выбирает направление через move и учитывает отрицательное расстояние', () => {
    const player = new Player(5, 'Игрок');

    player.move(-10);
    expect(player.position).toBe(4);

    player.move(10);
    expect(player.position).toBe(5);

    player.move(0);
    expect(player.position).toBe(5);
  });

  test('проверяет блокировку по порогу удачи', () => {
    const player = new Player(0, 'Игрок');
    jest.spyOn(player, 'getLuck').mockReturnValue(0.91);

    expect(player.isAttackBlocked()).toBe(true);

    player.getLuck.mockReturnValue(0.9);
    expect(player.isAttackBlocked()).toBe(false);
  });

  test('проверяет уклонение по ловкости и скорости', () => {
    const player = new Player(0, 'Игрок');
    jest.spyOn(player, 'getLuck').mockReturnValue(0.93);

    expect(player.dodged()).toBe(true);

    player.getLuck.mockReturnValue(0.92);
    expect(player.dodged()).toBe(false);
  });

  test('при блокировке повреждает оружие, а не игрока', () => {
    const player = new Player(0, 'Игрок');
    jest.spyOn(player, 'isAttackBlocked').mockReturnValue(true);
    jest.spyOn(player, 'dodged');
    jest.spyOn(player, 'takeDamage');

    player.takeAttack(20);

    expect(player.weapon.durability).toBe(Infinity);
    expect(player.dodged).not.toHaveBeenCalled();
    expect(player.takeDamage).not.toHaveBeenCalled();
  });

  test('при уклонении не наносит урон', () => {
    const player = new Player(0, 'Игрок');
    jest.spyOn(player, 'isAttackBlocked').mockReturnValue(false);
    jest.spyOn(player, 'dodged').mockReturnValue(true);
    jest.spyOn(player, 'takeDamage');

    player.takeAttack(20);

    expect(player.life).toBe(100);
    expect(player.takeDamage).not.toHaveBeenCalled();
  });

  test('без блокировки и уклонения наносит урон игроку', () => {
    const player = new Player(0, 'Игрок');
    jest.spyOn(player, 'isAttackBlocked').mockReturnValue(false);
    jest.spyOn(player, 'dodged').mockReturnValue(false);

    player.takeAttack(20);

    expect(player.life).toBe(80);
  });
});

describe('Атака и смена оружия', () => {
  test('не атакует противника вне дальности оружия', () => {
    const warrior = new Warrior(0, 'Воин');
    const archer = new Archer(2, 'Лучник');
    jest.spyOn(warrior, 'getLuck').mockReturnValue(0.5);

    warrior.tryAttack(archer);

    expect(archer.life).toBe(80);
    expect(warrior.weapon.durability).toBe(500);
  });

  test('не атакует отсутствующего или погибшего противника', () => {
    const warrior = new Warrior(0, 'Воин');
    const archer = new Archer(1, 'Лучник');
    archer.life = 0;

    expect(() => warrior.tryAttack(null)).not.toThrow();
    expect(() => warrior.tryAttack(archer)).not.toThrow();
    expect(warrior.weapon.durability).toBe(500);
  });

  test('изнашивает оружие и наносит рассчитанный урон', () => {
    const warrior = new Warrior(0, 'Воин');
    const archer = new Archer(1, 'Лучник');
    jest.spyOn(warrior, 'getLuck').mockReturnValue(0.5);
    jest.spyOn(archer, 'isAttackBlocked').mockReturnValue(false);
    jest.spyOn(archer, 'dodged').mockReturnValue(false);

    warrior.tryAttack(archer);

    expect(warrior.weapon.durability).toBe(495);
    expect(archer.life).toBe(62.5);
    expect(archer.position).toBe(1);
  });

  test('при совпадении позиций отбрасывает противника и удваивает урон', () => {
    const warrior = new Warrior(1, 'Воин');
    const archer = new Archer(1, 'Лучник');
    jest.spyOn(warrior, 'getLuck').mockReturnValue(0.5);
    jest.spyOn(archer, 'isAttackBlocked').mockReturnValue(false);
    jest.spyOn(archer, 'dodged').mockReturnValue(false);

    warrior.tryAttack(archer);

    expect(archer.position).toBe(2);
    expect(archer.life).toBe(45);
  });

  test('заменяет сломанное оружие по цепочке класса', () => {
    const warrior = new Warrior(0, 'Воин');

    warrior.weapon.durability = 0;
    warrior.checkWeapon();
    expect(warrior.weapon.name).toBe('Нож');

    const currentWeapon = warrior.weapon;
    warrior.checkWeapon();
    expect(warrior.weapon).toBe(currentWeapon);

    warrior.weapon.durability = 0;
    warrior.checkWeapon();
    expect(warrior.weapon.name).toBe('Рука');
    expect(warrior.weapon.isBroken()).toBe(false);
  });

  test('после поломки во время атаки переходит к следующему оружию', () => {
    const warrior = new Warrior(0, 'Воин');
    const archer = new Archer(1, 'Лучник');
    warrior.weapon.durability = 1;
    jest.spyOn(warrior, 'getLuck').mockReturnValue(0.5);
    jest.spyOn(archer, 'isAttackBlocked').mockReturnValue(false);
    jest.spyOn(archer, 'dodged').mockReturnValue(false);

    warrior.tryAttack(archer);

    expect(archer.life).toBe(75);
    expect(warrior.weapon.name).toBe('Нож');
  });
});

describe('Выбор противника и ход', () => {
  test('выбирает живого противника с минимальным здоровьем', () => {
    const warrior = new Warrior(0, 'Воин');
    const archer = new Archer(1, 'Лучник');
    const mage = new Mage(2, 'Маг');
    archer.life = 30;
    mage.life = 20;

    expect(warrior.chooseEnemy([warrior, archer, mage])).toBe(mage);

    mage.life = 0;
    expect(warrior.chooseEnemy([warrior, archer, mage])).toBe(archer);
    expect(warrior.chooseEnemy([warrior])).toBeNull();
  });

  test('двигается по направлению к противнику', () => {
    const warrior = new Warrior(0, 'Воин');
    const archer = new Archer(5, 'Лучник');

    warrior.moveToEnemy(archer);
    expect(warrior.position).toBe(2);

    expect(() => warrior.moveToEnemy(null)).not.toThrow();
    expect(warrior.position).toBe(2);
  });

  test('выполняет выбор, движение и атаку за один ход', () => {
    const warrior = new Warrior(0, 'Воин');
    const archer = new Archer(3, 'Лучник');
    jest.spyOn(warrior, 'chooseEnemy').mockReturnValue(archer);
    jest.spyOn(warrior, 'moveToEnemy');
    jest.spyOn(warrior, 'tryAttack');
    const players = [warrior, archer];

    warrior.turn(players);

    expect(warrior.chooseEnemy).toHaveBeenCalledWith(players);
    expect(warrior.moveToEnemy).toHaveBeenCalledWith(archer);
    expect(warrior.tryAttack).toHaveBeenCalledWith(archer);
    expect(warrior.moveToEnemy.mock.invocationCallOrder[0])
      .toBeLessThan(warrior.tryAttack.mock.invocationCallOrder[0]);
  });

  test('пропускает ход без противника или для погибшего игрока', () => {
    const warrior = new Warrior(0, 'Воин');
    jest.spyOn(warrior, 'moveToEnemy');
    jest.spyOn(warrior, 'tryAttack');

    warrior.turn([warrior]);
    expect(warrior.tryAttack).not.toHaveBeenCalled();

    warrior.life = 0;
    warrior.turn([warrior, new Archer(1, 'Лучник')]);
    expect(warrior.moveToEnemy).not.toHaveBeenCalled();
  });
});

describe('Функция play', () => {
  test('возвращает null для пустого списка', () => {
    expect(play([])).toBeNull();
  });

  test('сразу возвращает единственного живого игрока', () => {
    const player = new Player(0, 'Победитель');
    expect(play([player])).toBe(player);
  });

  test('завершает поединок и возвращает победителя', () => {
    const firstPlayer = new Player(0, 'Первый');
    const secondPlayer = new Player(1, 'Второй');

    firstPlayer.turn = jest.fn((players) => {
      const enemy = firstPlayer.chooseEnemy(players);
      enemy.takeDamage(enemy.life);
    });
    secondPlayer.turn = jest.fn();

    const winner = play([firstPlayer, secondPlayer]);

    expect(winner).toBe(firstPlayer);
    expect(secondPlayer.isDead()).toBe(true);
    expect(firstPlayer.turn).toHaveBeenCalledTimes(1);
    expect(secondPlayer.turn).not.toHaveBeenCalled();
  });

  test('пропускает игрока, который погиб до своего хода', () => {
    const firstPlayer = new Player(0, 'Первый');
    const secondPlayer = new Player(1, 'Второй');
    const thirdPlayer = new Player(2, 'Третий');

    firstPlayer.turn = jest.fn((players) => {
      const enemy = firstPlayer.chooseEnemy(players);

      if (enemy) {
        enemy.takeDamage(enemy.life);
      }
    });
    secondPlayer.turn = jest.fn();
    thirdPlayer.turn = jest.fn();

    const winner = play([firstPlayer, secondPlayer, thirdPlayer]);

    expect(winner).toBe(firstPlayer);
    expect(firstPlayer.turn).toHaveBeenCalledTimes(2);
    expect(secondPlayer.turn).not.toHaveBeenCalled();
    expect(thirdPlayer.turn).toHaveBeenCalledTimes(1);
  });
});
