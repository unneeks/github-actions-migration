import sys
import yaml
import json
import argparse
from engine import MLMappingEngine

def main():
    parser = argparse.ArgumentParser(description="Codefresh to GH Actions Migrator (Classic ML Version)")
    parser.add_argument("input", help="Path to codefresh.yml")
    parser.add_argument("--threshold", type=float, default=0.2, help="Similarity threshold for matching")
    args = parser.parse_args()

    try:
        engine = MLMappingEngine('ml-migrator/patterns.json')
        
        with open(args.input, 'r') as f:
            cf_pipeline = yaml.safe_load(f)
        
        if not cf_pipeline or 'steps' not in cf_pipeline:
            print("Error: Invalid Codefresh YAML")
            sys.exit(1)

        print(f"--- Migration Report for {args.input} ---")
        print(f"Using Classic ML Matcher (TF-IDF + Cosine Similarity)")
        
        gh_workflow = {
            "name": "Migrated Workflow",
            "on": ["push"],
            "jobs": {
                "migration": {
                    "runs-on": "ubuntu-latest",
                    "steps": []
                }
            }
        }

        for step_name, step_data in cf_pipeline['steps'].items():
            result = engine.match_step(step_name, step_data)
            
            print(f"\nStep: {step_name}")
            print(f"  Best Match: {result['match']['description']}")
            print(f"  Similarity Score: {result['score']:.4f}")
            
            if result['score'] >= args.threshold:
                snippet = engine.generate_snippet(result['match'], step_data)
                # Parse snippet back to yaml if it's multiple lines/complex
                try:
                    step_obj = yaml.safe_load(snippet)
                    if isinstance(step_obj, str):
                        step_obj = {"run": step_obj}
                    step_obj['name'] = step_name
                    gh_workflow['jobs']['migration']['steps'].append(step_obj)
                except:
                    gh_workflow['jobs']['migration']['steps'].append({
                        "name": step_name,
                        "run": snippet
                    })
            else:
                print(f"  [!] Confidence too low. Skipping automated mapping.")
                gh_workflow['jobs']['migration']['steps'].append({
                    "name": step_name,
                    "run": "# TODO: Manual migration required (Confidence low)"
                })

        # Save output
        output_file = "migrated-workflow-ml.yml"
        with open(output_file, 'w') as f:
            yaml.dump(gh_workflow, f, sort_keys=False)
            
        print(f"\nSuccessfully generated {output_file}")

    except Exception as e:
        print(f"An error occurred: {e}")
        sys.exit(1)

if __name__ == "__main__":
    main()
