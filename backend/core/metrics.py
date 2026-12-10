"""Prometheus metrics collection for incoming HTTP requests."""

from time import perf_counter

from prometheus_client import CONTENT_TYPE_LATEST, Counter, Histogram, generate_latest
from django.http import HttpResponse


HTTP_REQUESTS = Counter(
    "app_http_requests_total",
    "Total number of HTTP requests handled by the application.",
    ("method", "endpoint", "status"),
)
HTTP_REQUEST_DURATION = Histogram(
    "app_http_request_duration_seconds",
    "HTTP request duration in seconds.",
    ("method", "endpoint"),
)


class PrometheusMetricsMiddleware:
    """Record request counts and response durations for Prometheus."""

    def __init__(self, get_response):
        self.get_response = get_response

    def __call__(self, request):
        if request.path.rstrip("/") == "/metrics":
            return self.get_response(request)

        started_at = perf_counter()
        response = self.get_response(request)
        endpoint = getattr(getattr(request, "resolver_match", None), "view_name", None)
        endpoint = endpoint or "unmatched"

        HTTP_REQUESTS.labels(
            method=request.method,
            endpoint=endpoint,
            status=response.status_code,
        ).inc()
        HTTP_REQUEST_DURATION.labels(
            method=request.method,
            endpoint=endpoint,
        ).observe(perf_counter() - started_at)
        return response


def metrics_view(_request):
    """Expose collected metrics in Prometheus text format."""
    return HttpResponse(generate_latest(), content_type=CONTENT_TYPE_LATEST)
