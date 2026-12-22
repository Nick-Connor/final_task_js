const {
  Arm,
  Bow,
  Sword,
  Knife,
  Staff,
  LongBow,
  Axe,
  StormStaff
} = require('./weapon');

class Player {
  constructor(position, name) {
    this.life = 100;
    this.magic = 20;
    this.speed = 1;
    this.attack = 10;
    this.agility = 5;
    this.luck = 10;
    this.description = 'Игрок';
    this.weapon = new Arm();
    this.position = position;
    this.name = name;
    this.weaponProgression = [Knife, Arm];
    this.weaponIndex = 0;
    this.refreshInitialStats();
  }

  static log(message) {
    if (typeof Player.logger === 'function') {
      Player.logger(message);
    }
  }

  refreshInitialStats() {
    this.initialLife = this.life;
    this.initialMagic = this.magic;
  }

  getLuck() {
    const randomNumber = Math.random() * 100;
    return (randomNumber + this.luck) / 100;
  }

  getDamage(distance) {
    const attackDistance = Math.max(1, Math.abs(distance));

    if (attackDistance > this.weapon.range) {
      return 0;
    }

    const weaponDamage = this.weapon.getDamage();
    return (this.attack + weaponDamage) * this.getLuck() / attackDistance;
  }

  takeDamage(damage) {
    this.life = Math.max(0, this.life - damage);
  }

  isDead() {
    return this.life === 0;
  }

  moveLeft(distance) {
    const movement = Math.min(Math.abs(distance), this.speed);
    this.position -= movement;
  }

  moveRight(distance) {
    const movement = Math.min(Math.abs(distance), this.speed);
    this.position += movement;
  }

  move(distance) {
    if (distance < 0) {
      this.moveLeft(distance);
      return;
    }

    this.moveRight(distance);
  }

  isAttackBlocked() {
    return this.getLuck() > (100 - this.luck) / 100;
  }

  dodged() {
    const dodgeThreshold = (100 - this.agility - this.speed * 3) / 100;
    return this.getLuck() > dodgeThreshold;
  }

  takeAttack(damage) {
    if (this.isAttackBlocked()) {
      this.weapon.takeDamage(damage);
      Player.log(`${this.name} заблокировал атаку: прочность оружия снижена.`);
      return;
    }

    if (this.dodged()) {
      Player.log(`${this.name} уклонился от атаки.`);
      return;
    }

    this.takeDamage(damage);
    Player.log(`${this.name} получил урон ${damage}.`);
  }

  checkWeapon() {
    if (!this.weapon.isBroken()) {
      return;
    }

    while (this.weapon.isBroken() && this.weaponIndex < this.weaponProgression.length - 1) {
      this.weaponIndex += 1;
      const WeaponClass = this.weaponProgression[this.weaponIndex];
      this.weapon = new WeaponClass();
      Player.log(`${this.name} сменил оружие на «${this.weapon.name}».`);
    }
  }

  tryAttack(enemy) {
    if (!enemy || enemy.isDead()) {
      return;
    }

    const distance = Math.abs(this.position - enemy.position);

    if (distance > this.weapon.range) {
      Player.log(`${this.name} не достаёт до ${enemy.name}.`);
      return;
    }

    this.weapon.takeDamage(10 * this.getLuck());
    const damage = this.getDamage(Math.max(1, distance));

    if (this.position === enemy.position) {
      enemy.moveRight(1);
      enemy.takeAttack(damage * 2);
    } else {
      enemy.takeAttack(damage);
    }

    this.checkWeapon();
  }

  chooseEnemy(players) {
    const enemies = players.filter((player) => player !== this && !player.isDead());

    if (enemies.length === 0) {
      return null;
    }

    return enemies.reduce((weakestEnemy, player) => {
      return player.life < weakestEnemy.life ? player : weakestEnemy;
    });
  }

  moveToEnemy(enemy) {
    if (!enemy) {
      return;
    }

    this.move(enemy.position - this.position);
  }

  turn(players) {
    if (this.isDead()) {
      return;
    }

    const enemy = this.chooseEnemy(players);

    if (!enemy) {
      return;
    }

    this.moveToEnemy(enemy);
    this.tryAttack(enemy);
  }
}

Player.logger = null;

class Warrior extends Player {
  constructor(position, name) {
    super(position, name);
    this.life = 120;
    this.speed = 2;
    this.attack = 10;
    this.description = 'Воин';
    this.weapon = new Sword();
    this.weaponProgression = [Sword, Knife, Arm];
    this.refreshInitialStats();
  }

  takeDamage(damage) {
    const hasLowLife = this.life < this.initialLife / 2;
    const canUseMagic = hasLowLife && this.magic > 0 && this.getLuck() > 0.8;

    if (canUseMagic) {
      this.magic = Math.max(0, this.magic - damage);
      return;
    }

    super.takeDamage(damage);
  }
}

class Archer extends Player {
  constructor(position, name) {
    super(position, name);
    this.life = 80;
    this.magic = 35;
    this.attack = 5;
    this.agility = 10;
    this.description = 'Лучник';
    this.weapon = new Bow();
    this.weaponProgression = [Bow, Knife, Arm];
    this.refreshInitialStats();
  }

  getDamage(distance) {
    const attackDistance = Math.max(1, Math.abs(distance));

    if (attackDistance > this.weapon.range) {
      return 0;
    }

    const weaponDamage = this.weapon.getDamage();
    const damage = (this.attack + weaponDamage) * this.getLuck();
    return damage * attackDistance / this.weapon.range;
  }
}

class Mage extends Player {
  constructor(position, name) {
    super(position, name);
    this.life = 70;
    this.magic = 100;
    this.attack = 5;
    this.agility = 8;
    this.description = 'Маг';
    this.weapon = new Staff();
    this.weaponProgression = [Staff, Knife, Arm];
    this.refreshInitialStats();
  }

  takeDamage(damage) {
    if (this.magic > this.initialMagic / 2) {
      this.magic = Math.max(0, this.magic - 12);
      super.takeDamage(damage / 2);
      return;
    }

    super.takeDamage(damage);
  }
}

class Dwarf extends Warrior {
  constructor(position, name) {
    super(position, name);
    this.life = 130;
    this.attack = 15;
    this.luck = 20;
    this.description = 'Гном';
    this.weapon = new Axe();
    this.weaponProgression = [Axe, Knife, Arm];
    this.damageCount = 0;
    this.refreshInitialStats();
  }

  takeDamage(damage) {
    this.damageCount += 1;
    const isSixthAttack = this.damageCount % 6 === 0;
    const actualDamage = isSixthAttack && this.getLuck() > 0.5 ? damage / 2 : damage;
    super.takeDamage(actualDamage);
  }
}

class Crossbowman extends Archer {
  constructor(position, name) {
    super(position, name);
    this.life = 85;
    this.attack = 8;
    this.agility = 20;
    this.luck = 15;
    this.description = 'Арбалетчик';
    this.weapon = new LongBow();
    this.weaponProgression = [LongBow, Knife, Arm];
    this.refreshInitialStats();
  }
}

class Demiurge extends Mage {
  constructor(position, name) {
    super(position, name);
    this.life = 80;
    this.magic = 120;
    this.attack = 6;
    this.luck = 12;
    this.description = 'Демиург';
    this.weapon = new StormStaff();
    this.weaponProgression = [StormStaff, Knife, Arm];
    this.refreshInitialStats();
  }

  getDamage(distance) {
    const damage = super.getDamage(distance);
    const hasEmpoweredDamage = damage > 0 && this.magic > 0 && this.getLuck() > 0.6;
    return hasEmpoweredDamage ? damage * 1.5 : damage;
  }
}

module.exports = {
  Player,
  Warrior,
  Archer,
  Mage,
  Dwarf,
  Crossbowman,
  Demiurge
};
