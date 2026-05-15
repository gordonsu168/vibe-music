#!/usr/bin/env npx ts-node
import { AudioEngine } from './src/audio/engine';

async function testErrorSound() {
  const engine = new AudioEngine('default');
  await engine.init();
  console.log('Playing Error sound...');
  await engine.play('Error', 'error fix bug');
  console.log('Playing for 5 seconds...');
  await new Promise(resolve => setTimeout(resolve, 5000));
  await engine.stop();
  console.log('Done.');
  process.exit(0);
}

testErrorSound().catch(err => {
  console.error(err);
  process.exit(1);
});
