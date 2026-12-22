const {
  Weapon,
  Arm,
  Bow,
  Sword,
  Knife,
  Staff,
  LongBow,
  Axe,
  StormStaff
} = require('../src/weapon');

describe('Weapon', () => {
  test('сохраняет характеристики и уменьшает прочность не ниже нуля', () => {
    const weapon = new Weapon('Старый меч', 20, 10, 1);

    expect(weapon.name).toBe('Старый меч');
    expect(weapon.attack).toBe(20);
    expect(weapon.durability).toBe(10);
    expect(weapon.initDurability).toBe(10);
    expect(weapon.range).toBe(1);

    weapon.takeDamage(5);
    expect(weapon.durability).toBe(5);

    weapon.takeDamage(50);
    expect(weapon.durability).toBe(0);
    expect(weapon.isBroken()).toBe(true);
    expect(weapon.getDamage()).toBe(0);
  });

  test('рассчитывает урон на границе 30 % и ниже неё', () => {
    const weapon = new Weapon('Проверочное оружие', 20, 100, 1);

    expect(weapon.getDamage()).toBe(20);

    weapon.takeDamage(70);
    expect(weapon.durability).toBe(30);
    expect(weapon.getDamage()).toBe(20);

    weapon.takeDamage(1);
    expect(weapon.durability).toBe(29);
    expect(weapon.getDamage()).toBe(10);
    expect(weapon.isBroken()).toBe(false);
  });

  test('создаёт все виды оружия с характеристиками из таблиц', () => {
    const weaponCases = [
      {
        WeaponClass: Arm,
        name: 'Рука',
        attack: 1,
        durability: Infinity,
        range: 1
      },
      {
        WeaponClass: Bow,
        name: 'Лук',
        attack: 10,
        durability: 200,
        range: 3
      },
      {
        WeaponClass: Sword,
        name: 'Меч',
        attack: 25,
        durability: 500,
        range: 1
      },
      {
        WeaponClass: Knife,
        name: 'Нож',
        attack: 5,
        durability: 300,
        range: 1
      },
      {
        WeaponClass: Staff,
        name: 'Посох',
        attack: 8,
        durability: 300,
        range: 2
      },
      {
        WeaponClass: LongBow,
        name: 'Длинный лук',
        attack: 15,
        durability: 200,
        range: 4
      },
      {
        WeaponClass: Axe,
        name: 'Секира',
        attack: 27,
        durability: 800,
        range: 1
      },
      {
        WeaponClass: StormStaff,
        name: 'Посох Бури',
        attack: 10,
        durability: 300,
        range: 3
      }
    ];

    for (const weaponCase of weaponCases) {
      const weapon = new weaponCase.WeaponClass();

      expect(weapon.name).toBe(weaponCase.name);
      expect(weapon.attack).toBe(weaponCase.attack);
      expect(weapon.durability).toBe(weaponCase.durability);
      expect(weapon.initDurability).toBe(weaponCase.durability);
      expect(weapon.range).toBe(weaponCase.range);
    }
  });

  test('рука не изнашивается', () => {
    const arm = new Arm();

    arm.takeDamage(1000);

    expect(arm.durability).toBe(Infinity);
    expect(arm.getDamage()).toBe(1);
    expect(arm.isBroken()).toBe(false);
  });
});
