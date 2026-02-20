/**
 * Knowledge Base Manager
 * Manages the accumulation and retrieval of trading knowledge and insights
 */
const fs = require('fs').promises;
const path = require('path');

class KnowledgeBase {
  constructor(config) {
    this.config = config;
    this.knowledgeStore = new Map();
    this.initialize();
  }

  async initialize() {
    // Load existing knowledge from file if it exists
    try {
      const knowledgePath = path.join(this.config.storage.path, 'knowledge.json');
      const data = await fs.readFile(knowledgePath, 'utf8');
      this.knowledgeStore = new Map(JSON.parse(data));
      console.log(`Loaded ${this.knowledgeStore.size} knowledge entries`);
    } catch (error) {
      if (error.code !== 'ENOENT') {
        console.warn('Failed to load knowledge base:', error.message);
      }
      // Create storage directory if it doesn't exist
      await fs.mkdir(this.config.storage.path, { recursive: true });
    }
  }

  /**
   * Add new knowledge entry
   * @param {string} key - Knowledge key
   * @param {Object} knowledge - Knowledge data
   */
  async addKnowledge(key, knowledge) {
    const entry = {
      ...knowledge,
      timestamp: Date.now(),
      version: this.config.version
    };
    
    this.knowledgeStore.set(key, entry);
    await this.persist();
  }

  /**
   * Retrieve knowledge by key
   * @param {string} key - Knowledge key
   * @returns {Object|null} Knowledge entry or null
   */
  getKnowledge(key) {
    return this.knowledgeStore.get(key) || null;
  }

  /**
   * Search knowledge by pattern
   * @param {string} pattern - Search pattern
   * @returns {Array} Matching knowledge entries
   */
  searchKnowledge(pattern) {
    const results = [];
    const regex = new RegExp(pattern, 'i');
    
    for (const [key, entry] of this.knowledgeStore) {
      if (regex.test(key) || 
          (typeof entry.description === 'string' && regex.test(entry.description)) ||
          (entry.tags && entry.tags.some(tag => regex.test(tag)))) {
        results.push({ key, ...entry });
      }
    }
    
    return results;
  }

  /**
   * Get knowledge statistics
   * @returns {Object} Statistics about the knowledge base
   */
  getStatistics() {
    const stats = {
      totalEntries: this.knowledgeStore.size,
      lastUpdated: 0,
      categories: new Map()
    };
    
    for (const [key, entry] of this.knowledgeStore) {
      stats.lastUpdated = Math.max(stats.lastUpdated, entry.timestamp);
      
      if (entry.category) {
        const count = stats.categories.get(entry.category) || 0;
        stats.categories.set(entry.category, count + 1);
      }
    }
    
    return stats;
  }

  /**
   * Persist knowledge to disk
   */
  async persist() {
    try {
      const knowledgePath = path.join(this.config.storage.path, 'knowledge.json');
      const data = JSON.stringify(Array.from(this.knowledgeStore.entries()), null, 2);
      await fs.writeFile(knowledgePath, data, 'utf8');
    } catch (error) {
      console.error('Failed to persist knowledge base:', error.message);
    }
  }

  /**
   * Cleanup old knowledge entries
   */
  async cleanupOldEntries(maxAgeMs = 30 * 24 * 60 * 60 * 1000) {
    const now = Date.now();
    let removedCount = 0;
    
    for (const [key, entry] of this.knowledgeStore) {
      if (now - entry.timestamp > maxAgeMs) {
        this.knowledgeStore.delete(key);
        removedCount++;
      }
    }
    
    if (removedCount > 0) {
      await this.persist();
      console.log(`Cleaned up ${removedCount} old knowledge entries`);
    }
  }

  /**
   * Export knowledge base
   * @returns {Object} Knowledge base data
   */
  export() {
    return {
      version: this.config.version,
      timestamp: Date.now(),
      entries: Array.from(this.knowledgeStore.entries()).map(([key, value]) => ({
        key,
        ...value
      }))
    };
  }

  /**
   * Import knowledge base
   * @param {Object} data - Knowledge base data to import
   */
  async import(data) {
    if (data.version !== this.config.version) {
      throw new Error(`Version mismatch: expected ${this.config.version}, got ${data.version}`);
    }
    
    for (const entry of data.entries) {
      this.knowledgeStore.set(entry.key, {
        ...entry,
        timestamp: entry.timestamp || Date.now()
      });
    }
    
    await this.persist();
  }
}

module.exports = KnowledgeBase;