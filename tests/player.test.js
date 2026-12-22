const {
  Player,
  Warrior,
  Archer,
  Mage,
  Dwarf,
  Crossbowman,
  Demiurge
} = require('../src/player');
const { Staff } = require('../src/weapon');

afterEach(() => {
  jest.restoreAllMocks();
  Player.logger = null;
});

describe('Player', () => {
  test('имеет базовые характеристики', () => {
    const player = new Player(10, 'Бэтмен');

    expect(player.life).toBe(100);
    expect(player.magic).toBe(20);
    expect(player.speed).toBe(1);
    expect(player.attack).toBe(10);
    expect(player.agility).toBe(5);
    expect(player.luck).toBe(10);
    expect(player.description).toBe('Игрок');
    expect(player.weapon.name).toBe('Рука');
    expect(player.position).toBe(10);
    expect(player.name).toBe('Бэтмен');
  });

  test('вычисляет удачу по случайному числу', () => {
    jest.spyOn(Math, 'random').mockReturnValue(0.5);
    const player = new Player(0, 'Игрок');

    expect(player.getLuck()).toBe(0.6);
  });

  test('вычисляет урон с учётом оружия и расстояния', () => {
    const player = new Player(0, 'Игрок');
    player.weapon = new Staff();
    jest.spyOn(player, 'getLuck').mockReturnValue(0.5);

    expect(player.getDamage(2)).toBe(4.5);
    expect(player.getDamage(3)).toBe(0);
    expect(player.getDamage(0)).toBe(9);
  });

  test('ограничивает здоровье нулём и определяет смерть', () => {
    const player = new Player(0, 'Игрок');

    player.takeDamage(30);
    expect(player.life).toBe(70);
    expect(player.isDead()).toBe(false);

    player.takeDamage(100);
    expect(player.life).toBe(0);
    expect(player.isDead()).toBe(true);
  });

  test('поддерживает необязательный вывод игровых сообщений', () => {
    const logger = jest.fn();
    Player.logger = logger;
    Player.log('Сообщение');

    expect(logger).toHaveBeenCalledWith('Сообщение');

    Player.logger = null;
    expect(() => Player.log('Тихое сообщение')).not.toThrow();
  });
});

describe('Классы персонажей', () => {
  test('задаёт характеристики основных классов', () => {
    const warrior = new Warrior(0, 'Воин');
    const archer = new Archer(0, 'Лучник');
    const mage = new Mage(0, 'Маг');

    expect(warrior.life).toBe(120);
    expect(warrior.speed).toBe(2);
    expect(warrior.weapon.name).toBe('Меч');
    expect(archer.life).toBe(80);
    expect(archer.magic).toBe(35);
    expect(archer.weapon.name).toBe('Лук');
    expect(mage.life).toBe(70);
    expect(mage.magic).toBe(100);
    expect(mage.weapon.name).toBe('Посох');
  });

  test('задаёт характеристики улучшенных классов', () => {
    const dwarf = new Dwarf(0, 'Гном');
    const crossbowman = new Crossbowman(0, 'Арбалетчик');
    const demiurge = new Demiurge(0, 'Демиург');

    expect(dwarf.life).toBe(130);
    expect(dwarf.attack).toBe(15);
    expect(dwarf.luck).toBe(20);
    expect(dwarf.weapon.name).toBe('Секира');
    expect(crossbowman.life).toBe(85);
    expect(crossbowman.agility).toBe(20);
    expect(crossbowman.weapon.name).toBe('Длинный лук');
    expect(demiurge.magic).toBe(120);
    expect(demiurge.attack).toBe(6);
    expect(demiurge.weapon.name).toBe('Посох Бури');
  });

  test('воин при низком здоровье и высокой удаче принимает урон маной', () => {
    const warrior = new Warrior(0, 'Воин');
    warrior.life = 50;
    jest.spyOn(warrior, 'getLuck').mockReturnValue(0.9);

    warrior.takeDamage(5);
    expect(warrior.life).toBe(50);
    expect(warrior.magic).toBe(15);
  });

  test('воин без маны или удачи получает обычный урон', () => {
    const warrior = new Warrior(0, 'Воин');
    warrior.life = 50;
    warrior.magic = 0;
    jest.spyOn(warrior, 'getLuck').mockReturnValue(0.9);

    warrior.takeDamage(5);
    expect(warrior.life).toBe(45);

    warrior.magic = 20;
    warrior.getLuck.mockReturnValue(0.7);
    warrior.takeDamage(5);
    expect(warrior.life).toBe(40);
    expect(warrior.magic).toBe(20);
  });

  test('лучник учитывает расстояние и дальность оружия в уроне', () => {
    const archer = new Archer(0, 'Лучник');
    jest.spyOn(archer, 'getLuck').mockReturnValue(0.5);

    expect(archer.getDamage(2)).toBe(5);
    expect(archer.getDamage(4)).toBe(0);
  });

  test('маг при достаточной мане уменьшает урон и расходует ману', () => {
    const mage = new Mage(0, 'Маг');

    mage.takeDamage(50);
    expect(mage.life).toBe(45);
    expect(mage.magic).toBe(88);

    mage.magic = 50;
    mage.takeDamage(20);
    expect(mage.life).toBe(25);
    expect(mage.magic).toBe(50);
  });

  test('гном получает половинный урон каждым шестым ударом при удаче', () => {
    const dwarf = new Dwarf(0, 'Гном');
    jest.spyOn(dwarf, 'getLuck').mockReturnValue(0.6);

    for (let hit = 0; hit < 5; hit += 1) {
      dwarf.takeDamage(10);
    }

    expect(dwarf.life).toBe(80);

    dwarf.takeDamage(10);
    expect(dwarf.life).toBe(75);
  });

  test('гном без необходимой удачи получает полный шестой удар', () => {
    const dwarf = new Dwarf(0, 'Гном');
    dwarf.damageCount = 5;
    jest.spyOn(dwarf, 'getLuck').mockReturnValue(0.4);

    dwarf.takeDamage(10);
    expect(dwarf.life).toBe(120);
  });

  test('демиург усиливает урон при мане и высокой удаче', () => {
    const demiurge = new Demiurge(0, 'Демиург');
    jest.spyOn(demiurge, 'getLuck')
      .mockReturnValueOnce(0.5)
      .mockReturnValueOnce(0.7);

    expect(demiurge.getDamage(1)).toBe(12);
  });

  test('демиург не усиливает урон без маны или при низкой удаче', () => {
    const demiurge = new Demiurge(0, 'Демиург');
    demiurge.magic = 0;
    jest.spyOn(demiurge, 'getLuck').mockReturnValue(0.5);

    expect(demiurge.getDamage(1)).toBe(8);
  });
});
