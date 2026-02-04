# Travel Prompts D3 Visualization Project

## Overview
This project visualizes travel-related prompts extracted from the Databricks Dolly dataset using interactive D3.js charts. The dashboard provides insights into the types of travel queries, popular destinations, and travel activities based on real-world prompt data.

## Features
- **Bar Chart:** Distribution of travel prompts by category
- **Bar Chart with Legend:** Top 15 travel destinations mentioned
- **Pie Chart with Legend:** Types of travel activities in prompts (with percentage values)

## Folder Structure
```
d3_visualization/
  ├── index.html              # Main dashboard web page
  ├── visualization.js        # D3.js code for all charts
  ├── category_distribution.json  # Data for category bar chart
  ├── top_destinations.json       # Data for top destinations bar chart
  ├── travel_activities.json      # Data for travel activities pie chart
  ├── travel_prompts_dolly.json   # (Optional) Full processed prompt data
export_for_d3.py              # Python script to generate JSON files
extract_travel_prompts.py     # Python script to extract travel prompts from Dolly dataset
travel_prompts_dolly.csv      # Processed travel prompts (CSV)
requirements.txt              # Python dependencies
```

## How to Run the Visualization
1. **Generate Data (if needed):**
   - Ensure you have Python 3 and all dependencies installed:
     ```
     pip install -r requirements.txt
     ```
   - Run the data extraction and export scripts:
     ```
     python extract_travel_prompts.py
     python export_for_d3.py
     ```
   - This will create the necessary JSON files in the `d3_visualization/` folder.

2. **View the Dashboard:**
   - Open `d3_visualization/index.html` in your web browser.
   - All charts are interactive and update automatically from the JSON data files.

## File Descriptions
- **index.html**: The main web page for the dashboard. Loads D3.js and the visualization script.
- **visualization.js**: Contains all D3 code for rendering the charts and legends.
- **category_distribution.json**: Data for the category bar chart.
- **top_destinations.json**: Data for the top destinations bar chart (with legend).
- **travel_activities.json**: Data for the travel activities pie chart (with legend and percentages).
- **travel_prompts_dolly.json**: (Optional) Full set of processed travel prompts.
- **export_for_d3.py**: Python script to convert CSV data to JSON for D3.
- **extract_travel_prompts.py**: Python script to extract travel-related prompts from the Dolly dataset.
- **travel_prompts_dolly.csv**: Processed travel prompts in CSV format.
- **requirements.txt**: List of required Python packages.

## Customization
- To change keywords, categories, or activities, edit `extract_travel_prompts.py` and re-run the scripts.
- To add or modify visualizations, edit `visualization.js` and update `index.html` as needed.

## Notes
- The dashboard is fully client-side and does not require a server. For large datasets, you may use a local server (e.g., Python's `http.server`) to avoid browser CORS issues.
- The project is modular: you can add more charts or data files as needed.

## Credits
- Data: [Databricks Dolly 15k Dataset](https://huggingface.co/datasets/databricks/databricks-dolly-15k)
- Visualization: [D3.js](https://d3js.org/)

---

**For any issues or questions, please contact the project maintainer.**
