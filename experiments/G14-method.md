# G14 — External PMLB equation-discovery pilot

Six public Feynman datasets from [PMLB](https://github.com/EpistasisLab/pmlb) at fixed commit, verified Git LFS SHA-256. Three common random splits, 512 train, 512 validation, 2048 test. Four actual predictors: linear Ridge, quadratic Ridge, ExtraTrees and fixed grammar greedy residual feature selection. Candidate tuning uses only validation; no target formula or units imported into solver. This is a deliberately limited PMLB evaluation, NOT the full [SRBench](https://cavalab.org/srbench/datasets/) protocol, exact symbolic recovery, or independent replication. The six tasks were selected by the investigator after inspecting public dataset metadata; the grammar includes conventional functions and can fit some known task families. Report test NRMSE, R², size where defined, and wall time. No claims before CI results. Run python experiments/G14-pmlb.py /tmp/G14.json with pinned requirements; results artifact attached by workflow.


## Verified execution
[CI run 48224523082](https://github.com/Noetfield-Systems/LOGOS/actions/runs/48224523082) completed successfully; 72 method/split rows, 14/18 lowest-error splits for grammar-greedy. Mean NRMSE {"linear":0.4511616870465331,"polynomial2":0.12007194234129526,"extra_trees":0.19865140081273217,"grammar_greedy":0.09497575437254041}. Gravity family loses to polynomial ridge in all three splits; no universal superiority. [Archived CI summary](G14-ci-summary.json); full artifact attached to workflow, not yet committed as immutable raw result file.

