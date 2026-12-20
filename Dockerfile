FROM python:3.11-slim
WORKDIR /app
COPY . .
RUN if [ -f requirements.txt ]; then pip install --no-cache-dir -r requirements.txt; fi
ENV PORT=10000
EXPOSE 10000
CMD ["python", "_framework/http_server.py"]
