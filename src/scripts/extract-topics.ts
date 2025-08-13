import fs from 'fs';
import path from 'path';

const questionsPath = path.join(process.cwd(), '../data/questions.json');
const questionsData = JSON.parse(fs.readFileSync(questionsPath, 'utf8'));

const topics = new Set<string>();
const topicStats: Record<string, { count: number; difficulties: Record<string, number> }> = {};

questionsData.questions.forEach((question: any) => {
  const topic = question.topic;
  const difficulty = question.difficulty;
  
  topics.add(topic);
  
  if (!topicStats[topic]) {
    topicStats[topic] = { count: 0, difficulties: {} };
  }
  
  topicStats[topic].count++;
  topicStats[topic].difficulties[difficulty] = (topicStats[topic].difficulties[difficulty] || 0) + 1;
});

console.log('Available Topics:');
console.log(Array.from(topics).sort());

console.log('\nTopic Statistics:');
Object.entries(topicStats)
  .sort(([a], [b]) => a.localeCompare(b))
  .forEach(([topic, stats]) => {
    console.log(`${topic}: ${stats.count} questions`);
    Object.entries(stats.difficulties).forEach(([diff, count]) => {
      console.log(`  - ${diff}: ${count}`);
    });
  });

// Export for use in other files
export const availableTopics = Array.from(topics).sort();
export const topicStatistics = topicStats;