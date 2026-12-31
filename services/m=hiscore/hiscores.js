// hiscores.js
// Remember to include helpers.js before including this file

// Fetch functions
hiscores.loadDefaultHSTable = () => {
	hiscores.page = 0;
	hiscores.loadSkillTable(24);
}

hiscores.loadUserTable = (username) => {
	username = username.split("%20").join(" ");

	data = {
		type: 2,
		name: username,
		scaled: hiscores.scaled,
	};

	fetch(`${hiscores.apiURL}`, {
		method: "POST",
		headers: {
			"Content-Type": "application/json",
		},
		body: JSON.stringify(data)
	}).then(response => response.json()).then(result => {
		document.getElementById('search_name').style.color = 'black';

		hiscores.type = result.type;
		if (result.type == 16) {
			hiscores.id = result.id;
			throw "Query failed: " + result.id;
		}

		hiscores.rows = result.rows;
		hiscores.populatePlayerHSTable();
		hiscores.setHeadSkillText(hiscores.formatName(username, 0, result.rows[0].expRate, true));
	}).catch(error => {
		document.getElementById('search_name').style.color = 'red';
		document.getElementById('search_name').value = 'Player not found!';
		console.log('error', error);
		hiscores.loadDefaultHSTable();
	});
}

hiscores.loadUserTableByRank = (rank) => {
	data = {
		type: 2,
		rank: rank,
		scaled: hiscores.scaled,
	};

	fetch(`${hiscores.apiURL}`, {
		method: "POST",
		headers: {
			"Content-Type": "application/json",
		},
		body: JSON.stringify(data)
	}).then(response => response.json()).then(result => {
		hiscores.type = result.type;
		if (result.type == 16) {
			hiscores.id = result.id;
			throw "Query failed: " + result.id;
		}

		hiscores.rows = result.rows;
		hiscores.populatePlayerHSTable();
		hiscores.setHeadSkillText(hiscores.formatName(result.rows[0].name, 0, result.rows[0].expRate, true));
	}).catch(error => {
		console.log('error', error);
		hiscores.loadDefaultHSTable();
	});
}

hiscores.loadSkillTable = (skillId) => {
	hiscores.setHeadSkillText(hiscores.sName[skillId]);
	hiscores.setHeadSkillIcon(hiscores.sName[skillId]);

	data = {
		type: 1,
		id: skillId,
		page: hiscores.page,
		filter: hiscores.filter,
		scaled: hiscores.scaled,
	};

	fetch(`${hiscores.apiURL}`, {
		method: "POST",
		headers: {
			"Content-Type": "application/json",
		},
		body: JSON.stringify(data)
	}).then(response => response.json()).then(result => {

		hiscores.type = result.type;
		hiscores.id = result.id;
		if (result.type == 16) {
			throw "Query failed: " + result.id;
		}

		hiscores.page = result.page;
		hiscores.rows = result.rows;
		hiscores.populateSkillHSTable();
	}).catch(error => {
		console.log('error', error);
	});
}

hiscores.loadUserInSkillTable = (skillId, username) => {
	hiscores.setHeadSkillText(hiscores.sName[skillId]);
	hiscores.setHeadSkillIcon(hiscores.sName[skillId]);
	username = username.split("%20").join(" ");

	data = {
		type: 3,
		id: skillId,
		name: username,
		filter: hiscores.filter,
		scaled: hiscores.scaled,
	};

	fetch(`${hiscores.apiURL}`, {
		method: "POST",
		headers: {
			"Content-Type": "application/json",
		},
		body: JSON.stringify(data)
	}).then(response => response.json()).then(result => {

		hiscores.type = result.type;
		hiscores.id = result.id;
		if (result.type == 16) {
			throw "Query failed: " + result.id;
		}

		hiscores.page = result.page;
		hiscores.rows = result.rows;
		hiscores.populateSkillHSTable();
	}).catch(error => {
		console.log('error', error);
	});
}

// Populate functions
hiscores.populateSkillHSTable = () => {
	let unset = false;

	for (let i = 0; i < 25; i++) {
		row = document.getElementsByClassName(`row row${i + 1}`)[0];
		const playerData = hiscores.rows[i];

		if (!playerData || playerData.name === "") {
			unset = true;
		}

		row.childNodes[1].replaceWith(document.createElement("td"));
		row.childNodes[1].className = "rankCol";
		row.childNodes[1].innerHTML = (unset) ? "" : playerData.rank;

		row.childNodes[3].replaceWith(document.createElement("td"));
		row.childNodes[3].className = "alL";
		row.childNodes[3].innerHTML = (unset) ? "" : `<a href="./hiscores.html${"?player=" + playerData.name}${hiscores.getFiltersAsURLparams()}">${hiscores.formatName(playerData.name, playerData.ironMode, playerData.expRate)}</a>`;

		row.childNodes[5].replaceWith(document.createElement("td"));
		row.childNodes[5].className = "alL";
		row.childNodes[5].innerHTML = (unset) ? "" : playerData.level;

		row.childNodes[7].replaceWith(document.createElement("td"));
		row.childNodes[7].className = "alL";
		row.childNodes[7].innerHTML = (unset) ? "" : playerData.xp.toLocaleString();
	}

	hiscores.setPageArrowsVisibility(hiscores.page != 0, unset == false);
}

hiscores.populatePlayerHSTable = () => {

	switch (Number(hiscores.rows[0].ironMode)) {
		case 0x20:
			hiscores.setHeadSkillIcon("../../site/img/osrsimg/ironman.webp");
			break;
		case 0x40:
			hiscores.setHeadSkillIcon("../../site/img/osrsimg/hcim.webp");
			break;
		case 0x80:
			hiscores.setHeadSkillIcon("../../site/img/osrsimg/ultimateironman.webp");
			break;
		default:
			hiscores.setHeadSkillIcon("Constitution");
	}

	for (let i = 0; i < 25; i++) {
		row = document.getElementsByClassName(`row row${i + 1}`)[0];

		row.childNodes[1].replaceWith(document.createElement("td"));
		row.childNodes[1].className = "rankCol";
		row.childNodes[1].innerHTML = hiscores.rows[i].rank;

		row.childNodes[3].replaceWith(document.createElement("td"));
		row.childNodes[3].className = "alL";
		row.childNodes[3].innerHTML = `<a href="./hiscores.html?skill=${i}?player=${hiscores.rows[i].name}${hiscores.getFiltersAsURLparams()}">${hiscores.sName[i]}</a>`;

		row.childNodes[5].replaceWith(document.createElement("td"));
		row.childNodes[5].className = "alL";
		row.childNodes[5].innerHTML = hiscores.rows[i].level;

		row.childNodes[7].replaceWith(document.createElement("td"));
		row.childNodes[7].className = "alL";
		row.childNodes[7].innerHTML = hiscores.rows[i].xp.toLocaleString();
	}

	hiscores.setPageArrowsVisibility(false, false);
}

if (params.iron) {
	let irons = params.iron.split(";");

	for (let i = 0; i < irons.length; i++) {
		if (irons[i] === "nim") {
			hiscores.filter |= filters.IRON_STD;
			document.getElementById('check_iron').checked = true;
		}
		if (irons[i] === "hcim") {
			hiscores.filter |= filters.IRON_HCM;
			document.getElementById('check_hciron').checked = true;
		}
		if (irons[i] === "uim") {
			hiscores.filter |= filters.IRON_UIM;
			document.getElementById('check_ultiron').checked = true;
		}
	}
}
if (hiscores.filter == 0 && (params.iron || params.maxXP)) {
	hiscores.filter |= filters.IRON_NON | filters.IRON_STD | filters.IRON_HCM | filters.IRON_UIM;
}
if (params.maxXP || hiscores.filter != 0) {
	let maxXP = (params.maxXP) ? Number(params.maxXP) : 4;

	switch (maxXP) {
		case 4:
			hiscores.filter |= filters.EXP_10X;
			/* fallthrough */
		case 3:
			hiscores.filter |= filters.EXP_5X;
			/* fallthrough */
		case 2:
			hiscores.filter |= filters.EXP_2X;
			/* fallthrough */
		case 1:
			hiscores.filter |= filters.EXP_1X;
			break;
	}

	document.getElementById('maxXP').value = params.maxXP;
	document.getElementById('maxXPoutput').innerHTML = Math.round((Math.pow(maxXP, 3) / 3 - 1.6 * Math.pow(parseInt(maxXP), 2) + 4 * parseInt(maxXP) - 1.8) * 2) / 2;
}
if (params.world) {
	hiscores.world = Number(params.world);
}
if (params.page) {
	hiscores.page = Number(params.page);
}
if (params.modifier) {
	hiscores.scaled = params.modifier != "true";
	document.getElementById('check_modifier').checked = params.modifier == "true";
}

if (params.skill) {
	if (params.player && !params.page) {
		hiscores.loadUserInSkillTable(params.skill, params.player);
	} else {
		hiscores.loadSkillTable(params.skill);
	}
} else if (params.player) {
	hiscores.loadUserTable(params.player);
} else {
	hiscores.loadSkillTable(24);
}

if (hiscores.filter != 0) {
	document.getElementById("filter_submit").value = "Filter";
	document.getElementById("filter_div").style.height = "152px";
	// Add disable button
	document.getElementById("filter_clear_div").innerHTML = `<input id="filter_clear" type="submit" name="submit" class="buttonmedium" value="Clear" style="margin-top: 2px;">`
} else {
	document.getElementById("filter_clear_div").innerHTML = "";
	// Change width to 134 minus button size
	document.getElementById("filter_div").style.height = "124px";
}

hiscores.initializePageArrows();
hiscores.initalizeRightsideButtons();
hiscores.linkLeftTabSkillNames();
hiscores.changePlaqueWorld();
hiscores.updateLegendText();
hiscores.addSkillsAndActivityFilters();
