const DATA_URL = "https://raw.githubusercontent.com/freeCodeCamp/ProjectReferenceData/master/GDP-data.json";

const svg = d3.select("#chart");
const tooltip = d3.select("#tooltip");

const fullWidth = 960;
const fullHeight = 560;
const margin = { top: 20, right: 30, bottom: 55, left: 75 };
const width = fullWidth - margin.left - margin.right;
const height = fullHeight - margin.top - margin.bottom;

svg.attr("width", fullWidth).attr("height", fullHeight);

const chartArea = svg
  .append("g")
  .attr("transform", `translate(${margin.left},${margin.top})`);

const xAxisGroup = chartArea
  .append("g")
  .attr("id", "x-axis")
  .attr("transform", `translate(0,${height})`);

const yAxisGroup = chartArea.append("g").attr("id", "y-axis");

function quarterFromDate(dateString) {
  const month = new Date(dateString).getMonth();
  const quarter = Math.floor(month / 3) + 1;
  return `Q${quarter}`;
}

fetch(DATA_URL)
  .then((response) => response.json())
  .then((raw) => {
    const dataset = raw.data;

    const dates = dataset.map((d) => new Date(d[0]));
    const values = dataset.map((d) => d[1]);

    const xScale = d3
      .scaleTime()
      .domain([d3.min(dates), d3.max(dates)])
      .range([0, width]);

    const yScale = d3
      .scaleLinear()
      .domain([0, d3.max(values)])
      .nice()
      .range([height, 0]);

    const barWidth = width / dataset.length;

    xAxisGroup.call(d3.axisBottom(xScale));
    yAxisGroup.call(d3.axisLeft(yScale));

    const showTooltip = (event, d) => {
      const date = new Date(d[0]);
      const year = date.getFullYear();
      const quarter = quarterFromDate(d[0]);

      tooltip
        .style("opacity", 1)
        .attr("data-date", d[0])
        .html(`${year} ${quarter}<br>$${d[1].toLocaleString("en-US")} Billion`)
        .style("left", `${event.pageX + 12}px`)
        .style("top", `${event.pageY - 28}px`);
    };

    chartArea
      .selectAll(".bar")
      .data(dataset)
      .enter()
      .append("rect")
      .attr("class", "bar")
      .attr("data-date", (d) => d[0])
      .attr("data-gdp", (d) => d[1])
      .attr("x", (d) => xScale(new Date(d[0])))
      .attr("y", (d) => yScale(d[1]))
      .attr("width", barWidth)
      .attr("height", (d) => height - yScale(d[1]))
      .on("mouseover", showTooltip)
      .on("mouseenter", showTooltip)
      .on("mousemove", (event) => {
        tooltip
          .style("left", `${event.pageX + 12}px`)
          .style("top", `${event.pageY - 28}px`);
      })
      .on("mouseleave", () => {
        tooltip.style("opacity", 0);
      });
  })
  .catch((error) => {
    svg
      .append("text")
      .attr("x", fullWidth / 2)
      .attr("y", fullHeight / 2)
      .attr("text-anchor", "middle")
      .style("font-family", '"Space Grotesk", sans-serif')
      .style("fill", "#7a1f1f")
      .text("No se pudo cargar el dataset.");

    // Keep a console entry for debugging if network access fails.
    console.error("Error loading GDP data:", error);
  });
