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

    // Weekly share
    if (date.getDay() == 0) { // Sunday
        diaSources.push(["Society Tasks", 200]);
    }

    // Shared lives
    if (date.getDay() == 5 || date.getDay() == 6 || date.getDay() == 0) { // Friday, Sat, Sun
        diaSources.push(["Shared Lives", 60]);
    }

    // TODO: EVENT DIAS

    diaSources.forEach((el, index) => {
        nextDias += el[1];
    });

    return { nextDias, diaSources };
}

const calculateOnClick = () => {
    const diasInput = document.getElementById("diasInput");
    const dias = parseInt(diasInput.value, 10);
    setupTable(dias);
}

const setupTable = (dias) => {
    const tableRows = document.getElementById("table-rows");

    // Remove all existing rows
    while (tableRows.firstChild) {
        tableRows.removeChild(tableRows.lastChild);
    }

    let currentDate = new Date();
    let currentDias = dias;
    // TODO: Configurable parameter for how many dates?
    for (let i = 0; i < 100; i++) {
        const newRow = document.createElement("div");
        newRow.classList.add("table-row");

        const eventDiv = document.createElement("div");
        eventDiv.classList.add("table-cell", "text-center", "text-gray-300", "border-gray-300", "border-b-1", "pt-2", "pb-2");
        eventDiv.appendChild(document.createTextNode("None"));

        const dateDiv = document.createElement("div");
        dateDiv.classList.add("table-cell", "text-center", "text-gray-300", "border-gray-300", "border-b-1");
        dateDiv.appendChild(document.createTextNode(formatDate(currentDate)));

        const pullsDiv = document.createElement("div");
        pullsDiv.classList.add("table-cell", "text-center", "text-gray-300", "border-gray-300", "border-b-1");
        pullsDiv.appendChild(document.createTextNode(Math.floor(currentDias / 350)));

        const diasDiv = document.createElement("div");
        diasDiv.classList.add("table-cell", "text-center", "text-gray-300", "border-gray-300", "border-b-1");
        diasDiv.appendChild(document.createTextNode(currentDias));

        newRow.appendChild(eventDiv);
        newRow.appendChild(dateDiv);
        newRow.appendChild(pullsDiv);
        newRow.appendChild(diasDiv);
        
        tableRows.appendChild(newRow);

        currentDate = getNextDate(currentDate);
        currentDias = getNextDias(currentDias, currentDate).nextDias;
    }
}

window.onload = function() {
    setupTable(0);
}
