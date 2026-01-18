import time
from shared.logger import LOG
from lambda_functions.tools.google_maps_tool.directions import DirectionsManager
from lambda_functions.tools.web_search_tool.handler import handle_web_search


class ToolExecutionError(Exception):
    def __init__(self, tool_name: str, original: Exception = None):
        self.tool_name = tool_name
        self.original = original
        super().__init__(str(original) if original else tool_name)


class SustainabilityAnalyzer:
    """
    Internal logic for the Global Route Optimizer to calculate CO2 impact.
    Uses 2024–2025 emission factors (kg CO2e per passenger km).
    """

    @staticmethod
    def calculate_co2(mode: str, distance_km: float) -> dict:
        factors = {
            "FLIGHT": 0.255,
            "DRIVE": 0.171,
            "TRAIN": 0.035,
            "BUS": 0.027,
            "WALK": 0.0,
            "BICYCLE": 0.0
        }

        mode_upper = mode.upper()
        factor = factors.get(mode_upper, 0.08)

        total_co2 = round(distance_km * factor, 2)

        rating = (
            "Green Choice"
            if factor < 0.05
            else "Moderate Impact"
            if factor < 0.2
            else "High Impact"
        )

        return {
            "mode": mode_upper,
            "distance_km": distance_km,
            "total_co2_kg": total_co2,
            "sustainability_rating": rating,
            "insight": (
                f"Choosing {mode_upper} saves significant CO2 compared to driving."
                if rating == "Green Choice"
                else "This route has a standard carbon footprint."
            )
        }


class ToolOrchestrator:
    def __init__(self):
        self.sustainability = SustainabilityAnalyzer()

        self.registry = {
            "get_route": DirectionsManager.calculate_route,
            "search_local_context": handle_web_search,
            "analyze_sustainability": self.sustainability.calculate_co2
        }

    def execute_tool(self, tool_name: str, params: dict, session_id: str = "default"):
        """
        Executes a tool and returns valid data or raises.

        This function NEVER returns a fake success object.
        """

        tool_func = self.registry.get(tool_name)
        if not tool_func:
            LOG.error(f"Tool {tool_name} not found in registry.")
            raise ToolExecutionError(tool_name)

        start_time = time.time()

        try:
            if tool_name == "get_route":
                result = tool_func(
                    origin=params.get("origin"),
                    destination=params.get("destination"),
                    mode=params.get("mode", "DRIVE").upper()
                )

            elif tool_name == "analyze_sustainability":
                if "distance_km" not in params:
                    raise ValueError("distance_km missing")

                dist = float(params["distance_km"])

                result = tool_func(
                    mode=params.get("mode", "BUS"),
                    distance_km=dist
                )

            else:
                result = tool_func(params)

            if result is None:
                raise ToolExecutionError(tool_name)

            duration = round(time.time() - start_time, 3)
            LOG.info(
                f"Tool {tool_name} executed in {duration}s",
                extra={"session_id": session_id}
            )

            return result

        except Exception as e:
            LOG.error(f"Execution failure in {tool_name}", exc_info=True)
            raise ToolExecutionError(tool_name, e) from e
