let eventDatabase = {};

const getOngoingEvent = (date) => {
    const ongoingEvents = eventDatabase["data"].filter((el) => {
        return el.start_date <= date && date <= el.end_date
    });

    if (ongoingEvents.length >= 1) {
        return ongoingEvents[0];
    }

    return null;
}

const formatDate = (date) => {
    const monthToString = (month) => {
        switch(month) {
            case 1: return "Jan"; break;
            case 2: return "Feb"; break;
            case 3: return "Mar"; break;
            case 4: return "Apr"; break;
            case 5: return "May"; break;
            case 6: return "Jun"; break;
            case 7: return "Jul"; break;
            case 8: return "Aug"; break;
            case 9: return "Sep"; break;
            case 10: return "Oct"; break;
            case 11: return "Nov"; break;
            case 12: return "Dec"; break;
        }
    };

    const dateString = date.getDate();
    const monthString = monthToString(date.getMonth() + 1);
    const yearString = date.getFullYear();

    return `${dateString} ${monthString} ${yearString}`;
}

const getNextDate = (date) => {
    return new Date(date.valueOf() + (24 * 60 * 60 * 1000));
}

const isSameDate = (date1, date2) => {
    return (
        date1.getFullYear() === date2.getFullYear() &&
        date1.getMonth() === date2.getMonth() &&
        date1.getDate() === date2.getDate()
    );
}

const getNextDias = (dias, date) => {
    let nextDias = dias;
    let diaSources = []

    // Daily mission
    diaSources.push(["Dailies", 50]);

    // Starries
    diaSources.push(["Starries", 100]);

    // Mega Photo Battle
    diaSources.push(["Mega Photo Battle", 50]);

    // Weekly share
    if (date.getDay() == 1) { // Monday
        diaSources.push(["Weekly Share", 100]);
    }

    // Society Tasks
    if (date.getDay() == 0) { // Sunday
        diaSources.push(["Society Tasks", 200]);
    }

    // Shared lives
    if (date.getDay() == 5 || date.getDay() == 6 || date.getDay() == 0) { // Friday, Sat, Sun
        diaSources.push(["Shared Lives", 60]);
    }

    // Event Shop
    const ongoingEvent = getOngoingEvent(date);
    if (ongoingEvent && isSameDate(ongoingEvent.start_date, date)) {
        diaSources.push(["Event Shop", 900]);
    }

    // Megaphoto Shop
    if (date.getDate() == 1) {
        diaSources.push(["Megaphoto Shop", 1400]);
    }

    diaSources.forEach((el, index) => {
        nextDias += el[1];
    });

    return { nextDias, diaSources };
}

// Also works for tickets!
const formatDiaSources = (diaSources) => {
    return diaSources.reduce(
        (acc, current) => `${acc}\n${current[0]}: ${current[1]}`,
        ""
    ).slice(1);
}

const formatPulls = (dias, tickets) => {
    return `Diamond Pulls: ${Math.floor(dias / 350)}\nTicket Pulls: ${tickets}`
}

const getNextTickets = (tickets, date) => {
    let nextTickets = tickets;
    let ticketSources = []

    // Society Tasks
    if (date.getDay() == 0) { // Sunday
        ticketSources.push(["Society Tasks", 1]);
    }

    // Society Shop
    if (date.getDay() == 1) { // Monday
        ticketSources.push(["Society Shop", 1]);
    }

    ticketSources.forEach((el, index) => {
        nextTickets += el[1];
    });

    return { nextTickets, ticketSources };
}

const calculateOnClick = () => {
    const diasInput = document.getElementById("diasInput");
    const dias = isNaN(parseInt(diasInput.value, 10)) ? 0 : parseInt(diasInput.value, 10);

    const ticketsInput = document.getElementById("ticketsInput");
    const tickets = isNaN(parseInt(ticketsInput.value, 10)) ? 0 : parseInt(ticketsInput.value, 10);

    setupTable(dias, tickets);
}

const addTooltip = (tooltipId, tooltipText, tooltipReceiver) => {
    const tooltipsDiv = document.getElementById("tooltips-div");

    const newTooltip = document.createElement("div");
    newTooltip.classList.add("absolute", "z-50", "invisible", "text-sm", "shadow-xs", "opacity-0", "rounded-lg", "bg-gray-300", "p-3", "whitespace-pre-line");
    // newTooltip.appendChild(document.createTextNode(formatDiaSources(currentDiaSources)));
    newTooltip.appendChild(document.createTextNode(tooltipText));
    tooltipsDiv.appendChild(newTooltip);

    const tooltipOptions = {
        placement: 'bottom',
        triggerType: 'hover',
    };

    const instanceOptions = {
        id: tooltipId,
        override: true
    };
    
    return new Tooltip(newTooltip, tooltipReceiver, tooltipOptions, instanceOptions);
}

const setupTable = (dias, tickets) => {
    const tableRows = document.getElementById("table-rows");

    // Remove all existing rows
    while (tableRows.firstChild) {
        tableRows.removeChild(tableRows.lastChild);
    }

    let currentDate = new Date();
    let currentDias = dias;
    let currentDiaSources = [];
    let currentTickets = tickets;

    // TODO: Configurable parameter for how many dates?
    for (let i = 0; i < 100; i++) {
        const nextDias = getNextDias(currentDias, currentDate);
        currentDias = nextDias.nextDias;
        currentDiaSources = nextDias.diaSources;

        const nextTickets = getNextTickets(currentTickets, currentDate);
        currentTickets = nextTickets.nextTickets;
        currentTicketSources = nextTickets.ticketSources;

        const newRow = document.createElement("div");
        newRow.classList.add("table-row");

        const ongoingEvent = getOngoingEvent(currentDate);
        const eventDiv = document.createElement("div");
        eventDiv.classList.add("table-cell", "text-center", "text-gray-300", "border-gray-300", "border-b-1", "pt-2", "pb-2");
        
        if (ongoingEvent) {
            link = document.createElement("a");
            link.classList.add("text-sky-400", "visited:text-purple-400", "visited:underline");
            link.href = ongoingEvent.link;
            link.appendChild(document.createTextNode(ongoingEvent.title));

            eventDiv.appendChild(link);
        }
        else {
            eventDiv.appendChild(document.createTextNode("None"));
        }

        const dateDiv = document.createElement("div");
        dateDiv.classList.add("table-cell", "text-center", "text-gray-300", "border-gray-300", "border-b-1");
        dateDiv.appendChild(document.createTextNode(formatDate(currentDate)));

        const pullsDiv = document.createElement("div");
        pullsDiv.classList.add("table-cell", "text-center", "text-gray-300", "border-gray-300", "border-b-1");
        const currentPulls = Math.floor(currentDias / 350) + currentTickets
        pullsDiv.appendChild(document.createTextNode(currentPulls));
        addTooltip(`pulls_tooltip_${i}`, formatPulls(currentDias, currentTickets), pullsDiv);

        const diasDiv = document.createElement("div");
        diasDiv.classList.add("table-cell", "text-center", "text-gray-300", "border-gray-300", "border-b-1");
        diasDiv.appendChild(document.createTextNode(currentDias));
        addTooltip(`dia_tooltip_${i}`, formatDiaSources(currentDiaSources), diasDiv);

        const ticketsDiv = document.createElement("div");
        ticketsDiv.classList.add("table-cell", "text-center", "text-gray-300", "border-gray-300", "border-b-1");
        ticketsDiv.appendChild(document.createTextNode(currentTickets));
        addTooltip(`ticket_tooltip_${i}`, formatDiaSources(currentTicketSources), ticketsDiv);

        newRow.appendChild(eventDiv);
        newRow.appendChild(dateDiv);
        newRow.appendChild(pullsDiv);
        newRow.appendChild(diasDiv);
        newRow.appendChild(ticketsDiv);
        
        tableRows.appendChild(newRow);

        currentDate = getNextDate(currentDate);

    }
}

async function loadEventDatabase() {
    // TODO! Change this from mock data to actual data
    const response = await fetch("./data.json");
    const body = await response.json();
    eventDatabase = body;

    // eventDatabase = { "data": [ { "title": "新星团★闪耀的BIGBANG！", "start_date": "2026-12-23", "end_date": "2026-12-30", "link": "https://ensemblestars.huijiwiki.com/wiki/%E6%96%B0%E6%98%9F%E5%9B%A2%E2%98%85%E9%97%AA%E8%80%80%E7%9A%84BIGBANG%EF%BC%81" }, { "title": "春雷＊讴歌的暴风雨", "start_date": "2022-08-06", "end_date": "2022-08-14", "link": "https://ensemblestars.huijiwiki.com/wiki/%E6%98%A5%E9%9B%B7%EF%BC%8A%E8%AE%B4%E6%AD%8C%E7%9A%84%E6%9A%B4%E9%A3%8E%E9%9B%A8" } ] };

    // Replace Date strings with actual Date objects
    eventDatabase = {
        "data": eventDatabase["data"].map((el, index) => {
            return {
                ...el, 
                "start_date": new Date(
                    parseInt(el["start_date"].slice(0, 4), 10), 
                    parseInt(el["start_date"].slice(5, 7), 10) - 1, 
                    parseInt(el["start_date"].slice(8, 10), 10)
                ),
                "end_date": new Date(
                    parseInt(el["end_date"].slice(0, 4), 10), 
                    parseInt(el["end_date"].slice(5, 7), 10) - 1, 
                    parseInt(el["end_date"].slice(8, 10), 10)
                )
            }
        })
    };
}

window.onload = async function() {
    await loadEventDatabase();
    setupTable(0, 0);
}
