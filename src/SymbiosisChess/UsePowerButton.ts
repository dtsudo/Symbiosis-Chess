
import { IDisplayOutput } from "../DTLibrary/IDisplay.js";
import { IMouse } from "../DTLibrary/IMouse.js";
import { getSnapshot as getMouseSnapshot } from "../DTLibrary/CopiedMouse.js";
import { STANDARD_CLICK_COLOR, STANDARD_HOVER_COLOR, STANDARD_PRIMARY_BUTTON_BACKGROUND_COLOR } from "./Button.js";
import { black, DTColor } from "../DTLibrary/DTColor.js";
import { GameFont } from "../DTLibrary/GameFont.js";
import { IOffscreenCanvasImage } from "../DTLibrary/IOffscreenCanvasImage.js";
import { GameImage } from "../DTLibrary/GameImage.js";

let getUsePowerButton = function ({
			x,
			y,
			text,
			textXOffset,
			textYOffset,
			buttonIcon,
			isDesktop
		}: {
			x: number,
			y: number,
			text: string,
			textXOffset: number,
			textYOffset: number,
			buttonIcon: IOffscreenCanvasImage,
			isDesktop: boolean
		}) {

	let width1 = 120;
	let width2 = 80;
	let height = 80;

	let previousMouseInput: IMouse | null = null;
	let isHoverOverMainButton = false;
	let isHoverOverTooltipButton = false;
	let isClickedMainButton = false;
	let isClickedTooltipButton = false;

	let isMouseInRangeOfMainButton = function (mouseInput: IMouse): boolean {
		let mouseX = mouseInput.getX();
		let mouseY = mouseInput.getY();

		return x <= mouseX
			&& mouseX <= x + width1
			&& y <= mouseY
			&& mouseY <= y + height;
	};

	let isMouseInRangeOfTooltipButton = function (mouseInput: IMouse): boolean {
		let mouseX = mouseInput.getX();
		let mouseY = mouseInput.getY();

		return x + width1 < mouseX
			&& mouseX <= x + width1 + width2
			&& y <= mouseY
			&& mouseY <= y + height;
	};

	let processFrame = function ({ mouseInput }: { mouseInput: IMouse }): { wasMainButtonClicked: boolean, wasTooltipButtonClicked: boolean } {

		let didUserClickOnMainButton = false;

		if (isMouseInRangeOfMainButton(mouseInput)) {
			isHoverOverMainButton = true;

			if (mouseInput.isLeftMouseButtonPressed() && previousMouseInput !== null && !previousMouseInput.isLeftMouseButtonPressed())
				isClickedMainButton = true;

			if (isClickedMainButton && !mouseInput.isLeftMouseButtonPressed() && previousMouseInput !== null && previousMouseInput.isLeftMouseButtonPressed())
				didUserClickOnMainButton = true;

		} else {
			isHoverOverMainButton = false;
		}

		if (!mouseInput.isLeftMouseButtonPressed())
			isClickedMainButton = false;

		let didUserClickOnTooltipButton = false;

		if (isMouseInRangeOfTooltipButton(mouseInput)) {
			isHoverOverTooltipButton = true;

			if (mouseInput.isLeftMouseButtonPressed() && previousMouseInput !== null && !previousMouseInput.isLeftMouseButtonPressed())
				isClickedTooltipButton = true;

			if (isClickedTooltipButton && !mouseInput.isLeftMouseButtonPressed() && previousMouseInput !== null && previousMouseInput.isLeftMouseButtonPressed())
				didUserClickOnTooltipButton = true;

		} else {
			isHoverOverTooltipButton = false;
		}

		if (!mouseInput.isLeftMouseButtonPressed())
			isClickedTooltipButton = false;

		previousMouseInput = getMouseSnapshot(mouseInput);

		return {
			wasMainButtonClicked: didUserClickOnMainButton,
			wasTooltipButtonClicked: didUserClickOnTooltipButton
		};
	};

	let render = function (displayOutput: IDisplayOutput, numPower: number) {

		let color: DTColor = STANDARD_PRIMARY_BUTTON_BACKGROUND_COLOR;
		if (isHoverOverMainButton && isDesktop)
			color = STANDARD_HOVER_COLOR;
		if (isClickedMainButton)
			color = STANDARD_CLICK_COLOR;

		let drawBorder = isHoverOverMainButton && isDesktop || isClickedMainButton || isHoverOverTooltipButton && isDesktop || isClickedTooltipButton; 
		
		if (drawBorder)
			displayOutput.drawRoundedRectangle(
				x,
				y,
				width1,
				height,
				{ topLeftRadius: 10, topRightRadius: 0, bottomLeftRadius: 10, bottomRightRadius: 0 },
				color,
				true);

		displayOutput.drawOffscreenCanvasImageRotatedClockwise(
			buttonIcon,
			0,
			0,
			buttonIcon.getWidth(),
			buttonIcon.getHeight(),
			x,
			y,
			0,
			128,
			null);
		
		if (drawBorder)
			displayOutput.drawRoundedRectangle(
				x,
				y,
				width1,
				height,
				{ topLeftRadius: 10, topRightRadius: 0, bottomLeftRadius: 10, bottomRightRadius: 0 },
				black,
				false);
		
		displayOutput.drawText(
			x + textXOffset,
			y + height - textYOffset,
			text,
			GameFont.Roboto,
			16,
			black);
		
		if (numPower > 1)
			displayOutput.drawText(
				x + 100,
				y + 14,
				"x" + numPower,
				GameFont.Roboto,
				16,
				black);

		color = STANDARD_PRIMARY_BUTTON_BACKGROUND_COLOR;
		if ((isHoverOverMainButton || isHoverOverTooltipButton) && isDesktop)
			color = STANDARD_HOVER_COLOR;
		if (isClickedMainButton || isClickedTooltipButton)
			color = STANDARD_CLICK_COLOR;

		if (drawBorder) {
			displayOutput.drawRoundedRectangle(
				x + width1,
				y,
				width2,
				height,
				{ topLeftRadius: 0, topRightRadius: 10, bottomLeftRadius: 0, bottomRightRadius: 10 },
				color,
				true);

			displayOutput.drawRoundedRectangle(
				x + width1,
				y,
				width2,
				height,
				{ topLeftRadius: 0, topRightRadius: 10, bottomLeftRadius: 0, bottomRightRadius: 10 },
				black,
				false);
		}

		displayOutput.drawImageRotatedClockwise(
			GameImage.QuestionMark,
			0,
			0,
			displayOutput.getWidth(GameImage.QuestionMark),
			displayOutput.getHeight(GameImage.QuestionMark),
			x + width1 + 15,
			y + 17,
			0,
			64,
			{ alphaTimes100: 35 });
	};

	return {
		processFrame,
		render,
		setX: function (input: number) { x = input; },
		setY: function (input: number) { y = input; }
	};
};

export { getUsePowerButton };
