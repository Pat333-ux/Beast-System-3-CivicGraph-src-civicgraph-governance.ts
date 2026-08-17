// Beast-System-3-CivicGraph/src/civicgraph-governance.ts

import {
  CivicGraphRuntime,
  CivicNode,
  CivicEdge,
} from "./civicgraph-runtime";
import { CivicGraphPathways } from "./civicgraph-pathways";

export interface GovernanceRoute {
  nodeId: string;
  ministries: string[];
  strongestPathInfluence: number;
  weakestPathInfluence: number;
  workflow: string;
  authority: string;
}

export class CivicGraphGovernanceResolver {
  constructor(
    private graph: CivicGraphRuntime,
    private pathways: CivicGraphPathways
  ) {}

  // Determine which workflow should handle the identity
  private resolveWorkflow(node: CivicNode): string {
    switch (node.type) {
      case "CITIZEN":
        return "workflow_citizen_services";
      case "AGENT":
        return "workflow_agent_operations";
      case "MINISTRY":
        return "workflow_ministry_management";
      default:
        return "workflow_general_governance";
    }
  }

  // Determine which authority oversees the identity
  private resolveAuthority(node: CivicNode): string {
    switch (node.type) {
      case "CITIZEN":
        return "authority_public_affairs";
      case "AGENT":
        return "authority_field_command";
      case "MINISTRY":
        return "authority_executive_branch";
      default:
        return "authority_governance_core";
    }
  }

  // Main governance routing function
  public resolve(nodeId: string): GovernanceRoute | null {
    const snapshot = this.graph.snapshot();
    const node = snapshot.nodes.find(n => n.id === nodeId);
    if (!node) return null;

    const strongest = this.pathways.strongestPath(nodeId);
    const weakest = this.pathways.weakestPath(nodeId);
    const ministries = this.pathways.ministriesAffected(nodeId);

    return {
      nodeId,
      ministries,
      strongestPathInfluence: strongest ? strongest.totalInfluence : 0,
      weakestPathInfluence: weakest ? weakest.totalInfluence : 0,
      workflow: this.resolveWorkflow(node),
      authority: this.resolveAuthority(node),
    };
  }
}

// Example wiring
export function createGovernanceResolver(
  graph: CivicGraphRuntime,
  pathways: CivicGraphPathways
): CivicGraphGovernanceResolver {
  return new CivicGraphGovernanceResolver(graph, pathways);
}
