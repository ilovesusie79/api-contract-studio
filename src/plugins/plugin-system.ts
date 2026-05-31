export interface Plugin {
  name: string;
  version: string;
  hooks: {
    beforeDiff?: (base: any, head: any) => Promise<void>;
    afterDiff?: (result: any) => Promise<any>;
    onBreakingChange?: (change: any) => Promise<void>;
  };
}

export class PluginManager {
  private plugins: Plugin[] = [];

  register(plugin: Plugin): void {
    this.plugins.push(plugin);
    console.log(`Plugin registered: ${plugin.name} v${plugin.version}`);
  }

  async runHook(hookName: keyof Plugin['hooks'], ...args: any[]): Promise<any[]> {
    const results: any[] = [];
    
    for (const plugin of this.plugins) {
      const hook = plugin.hooks[hookName];
      if (hook) {
        try {
          const result = await hook(...args);
          results.push(result);
        } catch (error) {
          console.error(`Plugin ${plugin.name} hook ${hookName} failed:`, error);
        }
      }
    }
    
    return results;
  }

  getPlugins(): Plugin[] {
    return [...this.plugins];
  }
}
