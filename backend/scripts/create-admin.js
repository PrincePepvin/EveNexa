import 'dotenv/config';
import readline from 'node:readline';
import { stdin, stdout } from 'node:process';
import connectDB from '../src/config/db.js';
import User from '../src/models/User.js';
import {
  indianMobileAliases,
  normalizeEmail,
  normalizeIndianMobile,
  validatePassword,
} from '../src/utils/authValidation.js';

const ask = (question) =>
  new Promise((resolve) => {
    const terminal = readline.createInterface({ input: stdin, output: stdout });
    terminal.question(question, (answer) => {
      terminal.close();
      resolve(answer);
    });
  });

const askSecret = (question) =>
  new Promise((resolve, reject) => {
    if (!stdin.isTTY || typeof stdin.setRawMode !== 'function') {
      reject(new Error('Admin setup requires an interactive terminal'));
      return;
    }

    readline.emitKeypressEvents(stdin);
    stdin.setRawMode(true);
    stdout.write(question);

    let value = '';
    const onKeypress = (character, key) => {
      if (key?.ctrl && key.name === 'c') {
        cleanup();
        reject(new Error('Admin setup cancelled'));
      } else if (key?.name === 'return') {
        cleanup();
        resolve(value);
      } else if (key?.name === 'backspace') {
        value = value.slice(0, -1);
      } else if (character && !key?.ctrl && !key?.meta) {
        value += character;
      }
    };
    const cleanup = () => {
      stdin.removeListener('keypress', onKeypress);
      stdin.setRawMode(false);
      stdout.write('\n');
    };

    stdin.on('keypress', onKeypress);
  });

const createAdmin = async () => {
  if (!stdin.isTTY) throw new Error('Admin setup requires an interactive terminal');

  await connectDB();
  if (await User.exists({ role: 'admin' })) {
    throw new Error('An admin account already exists; bootstrap is only for the first admin');
  }

  const fullName = (await ask('Admin full name: ')).trim();
  const email = normalizeEmail(await ask('Admin email: '));
  const mobileNumber = normalizeIndianMobile(await ask('Indian mobile number: '));
  const password = await askSecret('Admin password (input hidden): ');
  const confirmPassword = await askSecret('Confirm admin password (input hidden): ');

  if (!fullName || fullName.length > 100) throw new Error('Enter a valid full name');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error('Enter a valid email');
  if (!mobileNumber) throw new Error('Enter a valid Indian mobile number');
  if (!validatePassword(password)) throw new Error('Password must be 8 to 72 bytes');
  if (password !== confirmPassword) throw new Error('Password confirmation does not match');

  const duplicate = await User.findOne({
    $or: [
      { email },
      ...indianMobileAliases(mobileNumber).map((value) => ({ mobileNumber: value })),
    ],
  });
  if (duplicate) throw new Error('Email or mobile number is already registered');

  const admin = await User.create({
    fullName,
    email,
    mobileNumber,
    password,
    role: 'admin',
  });
  console.log(`Created first admin account (${admin.email}).`);
};

createAdmin()
  .catch((error) => {
    console.error(`Admin setup failed: ${error.message}`);
    process.exitCode = 1;
  })
  .finally(async () => {
    const mongoose = await import('mongoose');
    await mongoose.default.disconnect();
  });
