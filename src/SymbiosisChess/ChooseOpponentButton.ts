
import { black } from "../DTLibrary/DTColor.js";
import { GameFont } from "../DTLibrary/GameFont.js";
import { IDisplayOutput } from "../DTLibrary/IDisplay.js";
import { IMouse } from "../DTLibrary/IMouse.js";
import { Button, getButton, STANDARD_CLICK_COLOR, STANDARD_HOVER_COLOR, STANDARD_PRIMARY_BUTTON_BACKGROUND_COLOR } from "./Button.js";

let getChooseOpponentButton = function ({
			x,
			y,
			opponentName,
			elo,
			isDesktop
		}: {
			x: number,
			y: number,
			opponentName: string,
			elo: number,
			isDesktop: boolean
		}) {

	let button: Button = getButton({
		x: x,
		y: y,
		width: 600,
		height: 70,
		backgroundColor: STANDARD_PRIMARY_BUTTON_BACKGROUND_COLOR,
		hoverColor: STANDARD_HOVER_COLOR,
		clickColor: STANDARD_CLICK_COLOR,
		text: "",
		textXOffset: 0,
		textYOffset: 0,
		font: GameFont.Roboto,
		fontSize: 32,
		isDesktop: isDesktop
	});

	let setX = function (newX: number) {
		x = newX;
		button.setX(newX);
	};

	let setY = function (newY: number) {
		y = newY;
		button.setY(newY);
	};

	let setElo = function (newElo: number) {
		elo = newElo;
	};

	let processFrame = function ({ mouseInput }: { mouseInput: IMouse }): { wasClicked: boolean } {

		let wasClicked = button.processFrame({ mouseInput }).wasClicked;

		return {
			wasClicked: wasClicked
		};
	};

	let render = function (displayOutput: IDisplayOutput): void {
		button.render(displayOutput);

		displayOutput.drawText(
			x + 10,
			y + 60,
			opponentName,
			GameFont.Roboto,
			32,
			black);

		displayOutput.drawText(
			x + 10,
			y + 30,
			"Elo: " + elo,
			GameFont.Roboto,
			24,
			black);
	};

	return {
		processFrame,
		render,
		setX,
		setY,
		setElo
	};
};

export { getChooseOpponentButton };
