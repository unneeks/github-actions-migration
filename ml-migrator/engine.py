import json
import yaml
import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

class MLMappingEngine:
    def __init__(self, patterns_path):
        with open(patterns_path, 'r') as f:
            self.patterns = json.load(f)
        
        # Prepare training data
        self.corpus = [p['cf_pattern'] for p in self.patterns]
        self.vectorizer = TfidfVectorizer(stop_words='english')
        self.X = self.vectorizer.fit_transform(self.corpus)

    def step_to_text(self, step_name, step_data):
        """Convert a YAML step definition to a textual feature string."""
        features = [step_name]
        if 'type' in step_data:
            features.append(step_data['type'])
        if 'image' in step_data:
            features.append(step_data['image'])
        if 'commands' in step_data:
            features.extend(step_data['commands'])
        
        # Flatten dictionary keys as markers
        for key in step_data.keys():
            features.append(key)
            
        return " ".join(str(f) for f in features).lower()

    def match_step(self, step_name, step_data):
        query_text = self.step_to_text(step_name, step_data)
        query_vec = self.vectorizer.transform([query_text])
        
        # Calculate similarity
        similarities = cosine_similarity(query_vec, self.X).flatten()
        best_match_idx = np.argmax(similarities)
        score = similarities[best_match_idx]
        
        return {
            "match": self.patterns[best_match_idx],
            "score": float(score),
            "original_text": query_text
        }

    def generate_snippet(self, match_data, step_data):
        template = match_data['gh_action']
        # Simple templating: replace {{key}} with value from step_data
        for key, value in step_data.items():
            placeholder = f"{{{{{key}}}}}"
            if placeholder in template:
                template = template.replace(placeholder, str(value))
        
        # Cleanup remaining placeholders
        import re
        template = re.sub(r'\{\{.*?\}\}', '# TODO: Missing parameter', template)
        return template
