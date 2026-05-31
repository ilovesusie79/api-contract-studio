import express from 'express';
import { ContractDiffer } from '../diff/differ';
import { BreakingChangeDetector } from '../rules/breaking-changes';
import * as fs from 'fs';
import * as path from 'path';

export class DashboardServer {
  private app: express.Application;
  private differ: ContractDiffer;
  private detector: BreakingChangeDetector;
  private historyDir: string;

  constructor(port: number = 3000) {
    this.app = express();
    this.differ = new ContractDiffer();
    this.detector = new BreakingChangeDetector();
    this.historyDir = path.join(process.cwd(), '.contract-history');
    
    if (!fs.existsSync(this.historyDir)) {
      fs.mkdirSync(this.historyDir, { recursive: true });
    }

    this.setupRoutes();
  }

  private setupRoutes(): void {
    this.app.use(express.json());
    this.app.use(express.static(path.join(__dirname, 'public')));

    this.app.post('/api/diff', async (req, res) => {
      try {
        const { baseContract, headContract } = req.body;
        const result = await this.differ.diff(baseContract, headContract);
        const breakingChanges = this.detector.detect(result.changes);

        const diffId = this.saveDiff(result, breakingChanges);

        res.json({
          id: diffId,
          result,
          breakingChanges,
          summary: {
            total: result.changes.length,
            breaking: breakingChanges.length,
            nonBreaking: result.changes.length - breakingChanges.length
          }
        });
      } catch (error) {
        res.status(500).json({ error: error.message });
      }
    });

    this.app.get('/api/history', (req, res) => {
      try {
        const files = fs.readdirSync(this.historyDir)
          .filter(f => f.endsWith('.json'))
          .map(f => {
            const data = JSON.parse(fs.readFileSync(path.join(this.historyDir, f), 'utf8'));
            return {
              id: f.replace('.json', ''),
              timestamp: data.timestamp,
              summary: data.summary
            };
          })
          .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

        res.json(files);
      } catch (error) {
        res.status(500).json({ error: error.message });
      }
    });

    this.app.get('/api/history/:id', (req, res) => {
      try {
        const filepath = path.join(this.historyDir, `${req.params.id}.json`);
        if (!fs.existsSync(filepath)) {
          return res.status(404).json({ error: 'Diff not found' });
        }
        const data = JSON.parse(fs.readFileSync(filepath, 'utf8'));
        res.json(data);
      } catch (error) {
        res.status(500).json({ error: error.message });
      }
    });

    this.app.delete('/api/history/:id', (req, res) => {
      try {
        const filepath = path.join(this.historyDir, `${req.params.id}.json`);
        if (fs.existsSync(filepath)) {
          fs.unlinkSync(filepath);
        }
        res.json({ success: true });
      } catch (error) {
        res.status(500).json({ error: error.message });
      }
    });

    this.app.get('/api/stats', (req, res) => {
      try {
        const files = fs.readdirSync(this.historyDir).filter(f => f.endsWith('.json'));
        let totalChanges = 0;
        let totalBreaking = 0;

        files.forEach(f => {
          const data = JSON.parse(fs.readFileSync(path.join(this.historyDir, f), 'utf8'));
          totalChanges += data.summary.total;
          totalBreaking += data.summary.breaking;
        });

        res.json({
          totalDiffs: files.length,
          totalChanges,
          totalBreaking,
          averageChangesPerDiff: files.length > 0 ? totalChanges / files.length : 0
        });
      } catch (error) {
        res.status(500).json({ error: error.message });
      }
    });
  }

  private saveDiff(result: any, breakingChanges: any[]): string {
    const id = Date.now().toString();
    const data = {
      id,
      timestamp: new Date().toISOString(),
      result,
      breakingChanges,
      summary: {
        total: result.changes.length,
        breaking: breakingChanges.length,
        nonBreaking: result.changes.length - breakingChanges.length
      }
    };

    fs.writeFileSync(
      path.join(this.historyDir, `${id}.json`),
      JSON.stringify(data, null, 2)
    );

    return id;
  }

  start(port: number): void {
    this.app.listen(port, () => {
      console.log(`Dashboard server running on http://localhost:${port}`);
    });
  }
}
