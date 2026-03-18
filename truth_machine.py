# { "Depends": "py-genlayer" }

from genlayer import *
import typing

class TruthMachine(gl.Contract):
    claims: dict[str, str] # Stores claims and their truth status

    def __init__(self):
        self.claims = {}

    @gl.public.write
    def submit_claim(self, claim_id: str, statement: str) -> None:
        # Use AI to determine the truthfulness of the statement
        # The Equivalence Principle ensures validators agree on the 'truth' based on criteria
        truth_status = gl.eq_principle.prompt_non_comparative(
            lambda: f"Is the following statement true or false? Answer with 'True' or 'False'. Statement: {statement}",
            task=f"Determine if the statement '{statement}' is true or false.",
            criteria="The answer must be either 'True' or 'False' based on common knowledge or factual information."
        )
        self.claims[claim_id] = truth_status

    @gl.public.view
    def get_claim_status(self, claim_id: str) -> str:
        return self.claims.get(claim_id, "Claim not found")

    @gl.public.view
    def get_all_claims(self) -> dict[str, str]:
        return self.claims
