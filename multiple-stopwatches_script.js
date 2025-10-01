//add multiple stopwatches at once, add macro keybinds, automatically fill in keyboard shortcuts

const allStopwatches = document.getElementById('all-stopwatches');
const template = document.getElementById('template');
const addStopwatchBtn = document.getElementById('add-stopwatch');
const removeAll = document.getElementById('remove-all');
const clearAll = document.getElementById('clear-all');
const addMacroDiv = document.getElementById('add-macro-div');
const addMacroBtn = document.getElementById('add-macro');
const addMacroInput = document.getElementById('add-macro-input');
const finalBlock = document.getElementById('0');
const sidebarList = document.querySelector('#sidebar div')
const macroListItemTemplate = document.getElementById('macro-li-template');
const deleteMacroBtn = document.getElementById('delete-macro-button');
let stopwatchArray = [];
let keybindObj = {};
let numStopwatches = 0;
let numIds = 1;
let dragged;

addStopwatchBtn.addEventListener('click', addStopwatch);
window.addEventListener('keydown', keyDownEvent);
removeAll.addEventListener('click', () => {
	let i = 0;
	while (i < stopwatchArray.length) {
		if (stopwatchArray[i].stopwatch) {
			removeStopwatch(stopwatchArray[i].stopwatch);
		} else {
			i++;
		}
	}
	numIds = 1; //reset IDs, since there is no chance of conflict
});
clearAll.addEventListener('click', () => stopwatchArray.forEach(sw => {
	if (sw.stopwatch) {
		clear(sw.stopwatch);
	}
}));
addMacroBtn.addEventListener('click', e => {
	const mainDiv = document.querySelector('.main');
	if (mainDiv.classList.toggle('macro-mode')) {
		addMacroBtn.textContent = 'Save Macro';
		addMacroDiv.classList.add('active');
		clearAll.disabled = 'true';
		removeAll.disabled = 'true';
		addStopwatchBtn.disabled = 'true';
	} else {
		addMacroBtn.textContent = 'Add a Macro';
		addMacroDiv.classList.remove('active');
		clearAll.disabled = '';
		removeAll.disabled = '';
		addStopwatchBtn.disabled = '';
		addMacroKeybind();
		addMacroInput.value = '';
		stopwatchArray.forEach(sw => {
			if (sw.stopwatch) {
				sw.stopwatch.querySelector('.macro-cb').checked = false;
			}
		});
	}
});
deleteMacroBtn.addEventListener('click', e => {
	let listOfMacros = Array.from(sidebarList.querySelectorAll('.macro-list-item'));
	listOfMacros.forEach(li => {
		if (li.querySelector('input').checked) {
			removeKeybind(li.querySelector('input').value);
		}
	});
});

addDragEvents(finalBlock);
stopwatchArray.push({id: "0", dropCount: 0});
addStopwatch();

setInterval(updateStopwatches, 10);

function addStopwatch() {
	let newStopwatch = template.cloneNode(true);
	newStopwatch.id = numIds.toString();

	let newKeybind = newStopwatch.querySelector('.keybind input');
	newKeybind.addEventListener('change', keybindChangeEvent);
	newKeybind.addEventListener('focus', saveOldKeybind)
	newKeybind.addEventListener('focus', () => disableDrag(newStopwatch));
	newKeybind.addEventListener('focusout', () => enableDrag(newStopwatch));

	let newTimeButton = newStopwatch.querySelector('.time button');
	newTimeButton.addEventListener('click', clickTimeButtonEvent);

	let newName = newStopwatch.querySelector('.name');
	newName.value = 'Stopwatch ' + (numIds);
	newName.addEventListener('change', nameChangeEvent);
	newName.addEventListener('focus', e => disableDrag(newStopwatch));
	newName.addEventListener('focusout', e => enableDrag(newStopwatch));

	let newDelButton = newStopwatch.querySelector('.remove');
	newDelButton.addEventListener('click', removeStopwatchUsingEvent);

	let newClearButton = newStopwatch.querySelector('.clear');
	newClearButton.addEventListener('click', e => clear(e.target.parentNode));

	addDragEvents(newStopwatch);

	let newStopwatchObj = {id: numIds.toString(),
						name: newName.value,
						stopwatch: newStopwatch,
						keybind: numIds <= 10 ? (numIds % 10).toString() : '',
						timeButton: newTimeButton,
						prevTime: 0,
						startTime: 0,
						dropCount: 0,
						};
	stopwatchArray.push(newStopwatchObj);
	allStopwatches.insertBefore(newStopwatch, finalBlock);
	numIds++;
	numStopwatches++;
}

function disableDrag(newStopwatch) {
	newStopwatch.setAttribute('draggable', false);
}

function enableDrag(newStopwatch) {
	newStopwatch.setAttribute('draggable', true);
}

function addDragEvents(newStopwatch) {
	newStopwatch.addEventListener('dragover', e => {
		e.preventDefault();
	});
	newStopwatch.addEventListener('dragenter', () => {
		let dividerParent = newStopwatch;
		swObj = stopwatchArray.find(sw => sw.id === dividerParent.id);
		swObj.dropCount++;
		dividerParent.querySelector('.divider').style.visibility = 'visible';
	});
	newStopwatch.addEventListener('dragleave', () => {
		let dividerParent = newStopwatch;
		swObj = stopwatchArray.find(sw => sw.id === dividerParent.id);
		swObj.dropCount--;
		if (swObj.dropCount === 0) {
			dividerParent.querySelector('.divider').style.visibility = '';
		}
	})
	newStopwatch.addEventListener('dragstart', () => {
		let dividerParent = newStopwatch;
		finalBlock.style.visibility = 'visible';
		dragged = dividerParent;
	});
	newStopwatch.addEventListener('drop', e => {
		e.preventDefault();
		let dividerParent = newStopwatch;
		swObj = stopwatchArray.find(sw => sw.id === dividerParent.id);
		swObj.dropCount = 0;
		dividerParent.querySelector('.divider').style.visibility = '';
		finalBlock.style.visibility = '';
		if (dragged.id !== dividerParent.id) {
			dividerParent.parentNode.removeChild(dragged);
			dividerParent.parentNode.insertBefore(dragged, dividerParent);
		}
	});
}

function getParentStopwatch(child) {
	let parent = child;
	while (!parent.id) {
		parent = parent.parentNode;
	}
	return parent;
}

function clear(sw) {
	let tb = sw.querySelector('.time button');
	tb.classList.remove('going');
	tb.textContent = '0.00';
}

function removeStopwatch(toRemove) {
	let swIndex = stopwatchArray.findIndex(sw => toRemove.id === sw.id)
	let sw = stopwatchArray[swIndex];
	stopwatchArray.splice(swIndex, 1);
	allStopwatches.removeChild(toRemove);
	for (let key in keybindObj) {
		let index = keybindObj[key].indexOf(sw);
		if (index >= 0) {
			keybindObj[key].splice(index, 1);
			if (keybindObj[key].length === 0) {
				removeKeybind(key);
			} else {
				updateMacroString(key);
			}
		}
	}
	numStopwatches--;
}

function updateMacroString(key) {
	let str = '';
	keybindObj[key].forEach(sw => str += sw.name + ', ');
	let sidebarItem = sidebarList.querySelector('label[for=cb-keybind-' + key + ']')
	if (sidebarItem) {
		sidebarItem.textContent = key + ': ' + str.slice(0, -2);
	}
}

function removeStopwatchUsingEvent(e) {
	removeStopwatch(getParentStopwatch(e.target));
}

function clickTimeButtonEvent(e) {
	e.target.classList.toggle('going');
	let stopwatchObj = stopwatchArray.find(sw => e.target === sw.timeButton);
	if (stopwatchObj) {
		stopwatchObj.startTime = new Date();
		stopwatchObj.prevTime = stopwatchObj.timeButton.textContent;
	}
}

function updateStopwatches() {
	//get array of stopwatches that are currently going
	let going = stopwatchArray.filter(sw => sw.timeButton && sw.timeButton.classList.contains('going'));
	for (let i = 0; i < going.length; i++) { //update each stopwatch in array
		let dur = (new Date() - going[i].startTime) / 1000;
		going[i].timeButton.textContent = parseFloat(Math.round((+going[i].prevTime + dur) * 100) / 100).toFixed(2); //round to 2 decimal places
	}
}

function keyDownEvent(e) {
	if (e.target.nodeName !== 'INPUT') { //do nothing if currently in a textbox
		//go through array to see if there is a stopwatch with this keybind
		let swArray = keybindObj[e.key];
		if (swArray) {
			swArray.forEach(sw => sw.timeButton.click());
		}
	}
}

function saveOldKeybind(e) {
	e.target.oldValue = e.target.value
}

function keybindChangeEvent(e) {
	if (e.target.value !== '') {
		checkKeybindAvailable(e.target.value).then(isAvailable => {
			if (isAvailable) {
				keybindObj[e.target.value] = [stopwatchArray.find(sw => getParentStopwatch(e.target).id === sw.id)];
			} else {
				e.target.value = e.target.oldValue;
			}
		});
	} else {
		removeKeybind(e.target.oldValue);
	}
}

function checkKeybindAvailable(kb) {
	return new Promise(async (resolve) => {
		let swArray = keybindObj[kb];
		if (swArray && swArray.length > 0) {
			const userConfirmed = await showNotification('The stopwatch(es) ' + swArray.map(sw => sw.name).join(', ') + ' already has this keybind. Replace?', true);
			if (userConfirmed) {
				removeKeybind(kb);
				resolve(true);
			} else {
				resolve(false);
			}
		} else {
			resolve(true);
		}
	});
}

function removeKeybind(key) {
	let identifier = 'keybind-' + key;
	let child = document.getElementById('keybind-' + key);
	if (child) { //macro
		sidebarList.removeChild(child);
	} else if (keybindObj[key].length > 0) { //individual
		keybindObj[key][0].stopwatch.querySelector('.keybind input').value = '';
	}
	delete keybindObj[key];
}

function nameChangeEvent(e) {
	let stopwatchChanged = stopwatchArray.find(sw => getParentStopwatch(e.target).id === sw.id);
	if (stopwatchChanged) {
		stopwatchChanged.name = e.target.value;
	}
	for (let key in keybindObj) {
		if (keybindObj[key].indexOf(stopwatchChanged) >= 0) {
			updateMacroString(key);
		}
	}
}

function addMacroKeybind() {
	let checkedStopwatches = [];
	stopwatchArray.forEach(sw => {
		if (sw.stopwatch && sw.stopwatch.querySelector('.macro-cb').checked) {
			checkedStopwatches.push(sw);
		}
	});

	if (checkedStopwatches.length > 1 && addMacroInput.value.length > 0) {
		checkKeybindAvailable(addMacroInput.value).then(isAvailable => {
			if (!isAvailable) return;

			let listItem = macroListItemTemplate.cloneNode(true);
			let checkbox = listItem.querySelector('input');
			let label = listItem.querySelector('label');
			let identifier = 'keybind-' + addMacroInput.value;
			let str = '';
			keybindObj[addMacroInput.value] = [];
			for (let sw of checkedStopwatches) {
				str += sw.name + ', ';
				keybindObj[addMacroInput.value].push(sw);
			}
			label.textContent = addMacroInput.value + ': ' + str.slice(0, -2);
			label.htmlFor = 'cb-' + identifier;
			checkbox.value = addMacroInput.value;
			checkbox.id = 'cb-' + identifier;
			listItem.id = identifier;
			sidebarList.appendChild(listItem);
		});
	} else if (checkedStopwatches.length === 1) {
		showNotification("Only 1 stopwatch checked - use an individual keybind instead");
	}
}

function showNotification(message, isConfirm = false) {
	return new Promise((resolve) => {
		const container = document.getElementById('notification-container');
		const notification = document.createElement('div');
		notification.className = 'notification';
		notification.textContent = message;

		if (isConfirm) {
			const buttonsDiv = document.createElement('div');
			buttonsDiv.className = 'buttons';

			const okButton = document.createElement('button');
			okButton.textContent = 'Replace';
			okButton.onclick = () => {
				closeNotification(notification);
				resolve(true);
			};

			const cancelButton = document.createElement('button');
			cancelButton.textContent = 'Cancel';
			cancelButton.className = 'cancel';
			cancelButton.onclick = () => {
				closeNotification(notification);
				resolve(false);
			};

			buttonsDiv.appendChild(okButton);
			buttonsDiv.appendChild(cancelButton);
			notification.appendChild(buttonsDiv);
		} else {
			setTimeout(() => closeNotification(notification), 3000);
		}

		container.appendChild(notification);
		setTimeout(() => notification.classList.add('show'), 10);

		function closeNotification(notification) {
			notification.classList.remove('show');
			notification.addEventListener('transitionend', () => {
				if (notification.parentNode) {
					notification.parentNode.removeChild(notification);
				}
			});
		}
	});
}