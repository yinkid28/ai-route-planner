from typing import Dict

# Global Emission Factors (kg CO2e per km)
EMISSION_FACTORS: Dict[str, float] = {
    "DRIVE": 0.171,
    "BUS": 0.027,
    "TRAIN": 0.035,
    "FLIGHT": 0.255
}

DEFAULT_UNIT = "METRIC"
MAX_RETRY_ATTEMPTS = 3