import { AutomationFlow } from './automation-flow';

describe('AutomationFlow', () => {
  let automation: AutomationFlow;

  beforeAll(() => {
    automation = new AutomationFlow();
  });

  it('should return workflow templates', () => {
    const workflows = automation.getWorkflowTemplates();

    expect(workflows).toBeDefined();
    expect(workflows.length).toBe(6);

    // Verify each workflow has required fields
    for (const wf of workflows) {
      expect(wf.id).toBeDefined();
      expect(wf.name).toBeDefined();
      expect(wf.trigger).toBeDefined();
      expect(wf.steps).toBeDefined();
      expect(wf.steps.length).toBeGreaterThan(0);
      expect(wf.enabled).toBe(true);
    }
  });

  it('should include daily content pipeline', () => {
    const workflows = automation.getWorkflowTemplates();
    const daily = workflows.find((w) => w.name.includes('Daily Content'));

    expect(daily).toBeDefined();
    expect(daily!.steps.length).toBe(7);
    expect(daily!.schedule).toBe('0 8 * * *');
  });

  it('should include engagement automation', () => {
    const workflows = automation.getWorkflowTemplates();
    const engagement = workflows.find((w) => w.name.includes('Engagement'));

    expect(engagement).toBeDefined();
    expect(engagement!.steps.length).toBe(5);
  });

  it('should generate workflow diagram', () => {
    const diagram = automation.getWorkflowDiagram();

    expect(diagram).toBeDefined();
    expect(diagram.length).toBeGreaterThan(100);
    expect(diagram).toContain('SCHEDULER');
    expect(diagram).toContain('TREND AGENT');
    expect(diagram).toContain('CONTENT AGENT');
    expect(diagram).toContain('VISUAL AGENT');
    expect(diagram).toContain('GROWTH');
    expect(diagram).toContain('INSTAGRAM API');
  });

  it('should have error handling in all workflow steps', () => {
    const workflows = automation.getWorkflowTemplates();

    for (const wf of workflows) {
      for (const step of wf.steps) {
        expect(step.errorHandling).toBeDefined();
        expect(step.errorHandling.length).toBeGreaterThan(0);
      }
    }
  });
});
