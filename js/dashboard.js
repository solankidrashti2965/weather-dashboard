const tooltip = d3.select("#tooltip");

// 1. Load Data
Promise.all([
    d3.json('data/eda_data.json').catch(e => null),
    d3.json('data/ml_results.json').catch(e => null),
    d3.json('data/model_params.json').catch(e => null)
]).then(function([eda, ml, params]) {
    if (!eda || !ml || !params) {
        d3.selectAll('.chart-container').html('<p style="color:red; text-align:center; margin-top:50px;">Data not found! Please run the python scripts first.</p>');
        return;
    }
    drawBarChart(eda.bar, "#bar-chart");
    drawScatterPlot(eda.scatter, "#scatter-chart");
    drawMLChart(ml, "#ml-chart");
    setupInteractivePredictor(params);
});


function drawBarChart(data, selector) {
    const margin = {top: 20, right: 30, bottom: 40, left: 40},
        width = document.querySelector(selector).clientWidth - margin.left - margin.right,
        height = document.querySelector(selector).clientHeight - margin.top - margin.bottom;

    const svg = d3.select(selector).html("").append("svg")
        .attr("width", width + margin.left + margin.right)
        .attr("height", height + margin.top + margin.bottom)
      .append("g")
        .attr("transform", `translate(${margin.left},${margin.top})`);

    const x = d3.scaleBand()
      .range([ 0, width ])
      .domain(data.map(d => `M-${d.Month}`))
      .padding(0.2);
    
    svg.append("g")
      .attr("transform", `translate(0,${height})`)
      .call(d3.axisBottom(x));

    const y = d3.scaleLinear()
      .domain([0, d3.max(data, d => d["Temperature (C)"])])
      .range([ height, 0]);
    svg.append("g")
      .call(d3.axisLeft(y));

    // Bars
    svg.selectAll("mybar")
      .data(data)
      .join("rect")
        .attr("x", d => x(`M-${d.Month}`))
        .attr("y", d => y(d["Temperature (C)"]))
        .attr("width", x.bandwidth())
        .attr("height", d => height - y(d["Temperature (C)"]))
        .attr("fill", "var(--accent)")
        .on("mouseover", function(event,d) {
              tooltip.style("opacity", 1)
                     .html(`Month: ${d.Month}<br>Avg Temp: ${d["Temperature (C)"].toFixed(2)}C`);
        })
        .on("mousemove", function(event) {
              tooltip.style("left", (event.pageX + 10) + "px")
                     .style("top", (event.pageY - 20) + "px");
        })
        .on("mouseleave", function(event,d) {
              tooltip.style("opacity", 0);
        });
}

function drawScatterPlot(data, selector) {
    const margin = {top: 20, right: 30, bottom: 40, left: 40},
        width = document.querySelector(selector).clientWidth - margin.left - margin.right,
        height = document.querySelector(selector).clientHeight - margin.top - margin.bottom;

    const svg = d3.select(selector).html("").append("svg")
        .attr("width", width + margin.left + margin.right)
        .attr("height", height + margin.top + margin.bottom)
      .append("g")
        .attr("transform", `translate(${margin.left},${margin.top})`);

    const x = d3.scaleLinear()
      .domain([0, d3.max(data, d => d.Humidity)])
      .range([ 0, width ]);
    
    svg.append("g")
      .attr("transform", `translate(0,${height})`)
      .call(d3.axisBottom(x));

    // X axis label
    svg.append("text").attr("class", "axis-label")
        .attr("text-anchor", "end").attr("x", width).attr("y", height + 30)
        .text("Humidity");

    const y = d3.scaleLinear()
      .domain([d3.min(data, d => d["Temperature (C)"]) - 5, d3.max(data, d => d["Temperature (C)"]) + 5])
      .range([ height, 0]);
    
    svg.append("g")
      .call(d3.axisLeft(y));

    // Y axis label
    svg.append("text").attr("class", "axis-label")
        .attr("text-anchor", "end").attr("x", 0).attr("y", -10)
        .text("Temp (C)");

    // Dots
    svg.append('g')
      .selectAll("dot")
      .data(data)
      .join("circle")
        .attr("cx", d => x(d.Humidity) )
        .attr("cy", d => y(d["Temperature (C)"]) )
        .attr("r", 4)
        .style("fill", "var(--accent-red)")
        .style("opacity", 0.6)
        .on("mouseover", function(event,d) {
            d3.select(this).attr('r', 8).style("opacity", 1);
            tooltip.style("opacity", 1)
                   .html(`Temp: ${d["Temperature (C)"].toFixed(2)}<br>Humidity: ${d.Humidity.toFixed(2)}`);
        })
        .on("mousemove", function(event) {
              tooltip.style("left", (event.pageX + 10) + "px")
                     .style("top", (event.pageY - 20) + "px");
        })
        .on("mouseleave", function(event,d) {
            d3.select(this).attr('r', 4).style("opacity", 0.6);
            tooltip.style("opacity", 0);
        });
}

function drawMLChart(data, selector) {
    const rf = data.metrics['Random Forest'];
    document.getElementById('ml-metrics').innerHTML = `
        <div class="metric-box">R² Score: <span>${rf.R2.toFixed(3)}</span></div>
        <div class="metric-box">RMSE: <span>${rf.RMSE.toFixed(2)}</span></div>
    `;

    const chartData = data.predictions;
    const margin = {top: 20, right: 30, bottom: 40, left: 40},
        width = document.querySelector(selector).clientWidth - margin.left - margin.right,
        height = document.querySelector(selector).clientHeight - margin.top - margin.bottom;

    const svg = d3.select(selector).html("").append("svg")
        .attr("width", width + margin.left + margin.right)
        .attr("height", height + margin.top + margin.bottom)
      .append("g")
        .attr("transform", `translate(${margin.left},${margin.top})`);

    const x = d3.scaleLinear()
      .domain([0, d3.max(chartData, d => d.index)])
      .range([ 0, width ]);

    const yMin = d3.min(chartData, d => Math.min(d.Actual, d.Predicted)) - 2;
    const yMax = d3.max(chartData, d => Math.max(d.Actual, d.Predicted)) + 2;
    
    const y = d3.scaleLinear().domain([yMin, yMax]).range([ height, 0]);
    svg.append("g").call(d3.axisLeft(y));
    
    svg.append("text").attr("class", "axis-label")
        .attr("text-anchor", "end").attr("x", 0).attr("y", -10)
        .text("Temperature (C)");

    // Add Actual line
    svg.append("path")
      .datum(chartData)
      .attr("fill", "none")
      .attr("stroke", "var(--accent)")
      .attr("stroke-width", 2)
      .attr("d", d3.line()
        .x(d => x(d.index))
        .y(d => y(d.Actual))
        .curve(d3.curveMonotoneX)
        );

    // Add Predicted line
    svg.append("path")
      .datum(chartData)
      .attr("fill", "none")
      .attr("stroke", "var(--accent-red)")
      .attr("stroke-width", 2)
      .style("stroke-dasharray", ("3, 3"))
      .attr("d", d3.line()
        .x(d => x(d.index))
        .y(d => y(d.Predicted))
        .curve(d3.curveMonotoneX)
        );

    // Legend
    svg.append("circle").attr("cx",width-100).attr("cy",20).attr("r", 4).style("fill", "var(--accent)")
    svg.append("text").attr("x", width-90).attr("y", 20).text("Actual").style("font-size", "12px").attr("alignment-baseline","middle").attr("fill", "white")
    svg.append("circle").attr("cx",width-100).attr("cy",40).attr("r", 4).style("fill", "var(--accent-red)")
    svg.append("text").attr("x", width-90).attr("y", 40).text("Predicted (RF)").style("font-size", "12px").attr("alignment-baseline","middle").attr("fill", "white")
}

function setupInteractivePredictor(params) {
    const form = document.getElementById('prediction-form');
    const resultBox = document.getElementById('prediction-result');
    const resultSpan = resultBox.querySelector('span');

    form.addEventListener('submit', function(e) {
        e.preventDefault();

        // 1. Gather Inputs (Must match the python features sequence: Humidity, Wind Speed, Pressure, Visibility)
        const inputs = [
            parseFloat(document.getElementById('input-humidity').value),
            parseFloat(document.getElementById('input-wind').value),
            parseFloat(document.getElementById('input-pressure').value),
            parseFloat(document.getElementById('input-visibility').value)
        ];

        // 2. Scale Inputs standardizing via scaler logic extracted from Python
        const scaledInputs = inputs.map((val, idx) => {
            return (val - params.scaler_mean[idx]) / params.scaler_scale[idx];
        });

        // 3. Apply Linear Regression Formula: intercept + (coef1 * x1) + (coef2 * x2) ...
        let prediction = params.lr_intercept;
        for(let i=0; i<scaledInputs.length; i++) {
            prediction += params.lr_coefficients[i] * scaledInputs[i];
        }

        // 4. Update UI
        resultBox.style.display = 'block';
        resultSpan.innerText = prediction.toFixed(2) + " °C";
        
        // Add a slight animation
        resultBox.style.opacity = '0';
        setTimeout(() => resultBox.style.opacity = '1', 10);
        resultBox.style.transition = 'opacity 0.4s ease';
    });
}

