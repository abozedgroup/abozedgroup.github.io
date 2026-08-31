function fetchChartData(url, containerId) {
    fetch(url)
        .then(response => response.json())
        .then(jsonData => createChart(containerId, jsonData.data))
        .catch(error => console.error('Error fetching data:', error));
}

function createChart(containerId, data) {
    const container = document.getElementById(containerId);
    const chart = LightweightCharts.createChart(container, {
        width: container.clientWidth || 1024,
        height: container.clientHeight || 800,
        layout: {
            background: { color: '#ffffff' },
            textColor: '#333',
        },
        rightPriceScale: {
            borderVisible: false,
        },
        timeScale: {
            borderVisible: false,
        },
    });

    // Bar series for OHLC price data (uses the default right price scale)
    const barSeries = chart.addBarSeries({
        upColor: 'rgba(0, 150, 136, 0.8)',
        downColor: 'rgba(255, 82, 82, 0.8)',
    });

    // Histogram series for volume, rendered as an overlay on its own scale
    const volumeSeries = chart.addHistogramSeries({
        priceFormat: {
            type: 'volume',
        },
        priceScaleId: '',
    });

    const barData = [];
    const volumeData = [];
    for (let i = 0; i < data.length; i++) {
        const item = data[i];
        const isUpDay = item.close > (i > 0 ? data[i - 1].close : item.open);

        const bar = {
            time: item.date,
            open: item.open,
            high: item.high,
            low: item.low,
            close: item.close,
            color: isUpDay ? 'rgba(0, 150, 136, 0.8)' : 'rgba(255, 82, 82, 0.8)',
        };
        const volume = {
            time: item.date,
            value: item.volume,
            color: isUpDay ? 'rgba(0, 150, 136, 0.5)' : 'rgba(255, 82, 82, 0.5)',
        };

        // The series data must be strictly ascending by time. The source data
        // contains a few duplicate timestamps, so collapse them by keeping the
        // most recent entry for each timestamp.
        const lastBar = barData[barData.length - 1];
        if (lastBar && lastBar.time === item.date) {
            barData[barData.length - 1] = bar;
            volumeData[volumeData.length - 1] = volume;
        } else {
            barData.push(bar);
            volumeData.push(volume);
        }
    }

    barSeries.setData(barData);
    volumeSeries.setData(volumeData);

    // Keep the volume histogram confined to the bottom portion of the chart.
    volumeSeries.priceScale().applyOptions({
        scaleMargins: {
            top: 0.7,
            bottom: 0.0,
        },
    });

    chart.timeScale().fitContent();

    window.addEventListener('resize', () => {
        chart.applyOptions({
            width: container.clientWidth || 1024,
            height: container.clientHeight || 800,
        });
    });
}

fetchChartData('data.json', 'chartContainer');
