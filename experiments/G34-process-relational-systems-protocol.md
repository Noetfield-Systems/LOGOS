# G34 — Process-relational systems: topology and local convergence

**Protocol:** LOGOS-G34-v1  
**Status:** Executed synthetic demonstration; not an empirical study.  
**Date:** 2026-12-29  
**Implementation:** G34-process-relational-systems.mjs  
**Archived output:** G34-process-relational-systems-results.json

## Research question

Under a fixed local averaging rule and identical initial states, how does network topology change convergence and residual between-component differences?

This is a narrow computational question about a defined system. It does not test consciousness, cosmic information, synchronicity or a universal ontology.

## Model

For node i at discrete step t:

x_i(t+1) = x_i(t) + α [mean(x_j(t): j ∈ N(i)) − x_i(t)]

where N(i) is the node's fixed neighbor set and α is a coupling parameter in [0,1]. Nodes without neighbors retain their value. All updates are synchronous and use the prior step's state.

Default run: 24 nodes; 320 update steps; coupling α = 0.25; seeded pseudo-random initial states in [0,1]; same initial state vector for all topologies.

## Comparison conditions

1. Isolated: 24 disconnected nodes.
2. Ring: one connected cycle.
3. Two-cluster: two disconnected 12-node cycles.
4. Complete: all nodes connected to all other nodes.

## Outcomes

- Global population variance of node states.
- Within-component variance.
- Between-component variance.
- Variance reduction relative to the shared initial vector.
- Component count and final node states.

The variance decomposition is required to reconcile:

global variance = within-component variance + between-component variance.

## Acceptance tests

- Identical configuration and seed reproduce identical output.
- Component counts match the four specified topologies.
- All state values remain within [0,1].
- The complete graph has lower final global variance than the two-cluster graph.
- Two-cluster and ring coupling reduce global variance relative to isolated nodes.
- Within- plus between-component variance reconciles with global variance to numerical tolerance.

## Executed result

The canonical run is archived in G34-process-relational-systems-results.json. For the fixed synthetic seed and parameters, final global variance was approximately:
- isolated: 0.0788705;
- ring: 0.00005490;
- two-cluster: 0.00710844;
- complete: approximately zero (floating-point residual).

Within each connected component, local averaging approaches consensus. The two disconnected clusters converge internally but retain a between-cluster difference. These results follow from the specified toy model and are not general claims about natural systems.

## Reproduction

From the repository root:

    node experiments/G34-process-relational-systems.mjs
    node experiments/test.mjs

The second command also runs the existing LOGOS regression harness and compares the deterministic G34 result with the archived JSON.

## Limitations

- Synthetic initial states and hand-selected graph topologies.
- No data from organisms, people, the cosmos or external observational systems.
- No model selection against real-world alternatives.
- No causal inference beyond the specified update rule.
- No claim about phenomenal experience, cosmic subjectivity, divine agency or additional information channels.
- Results are sensitive to topology, update rule, coupling and run length; broader generalization requires new protocols and data.
