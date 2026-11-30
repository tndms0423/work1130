const solids = {
  cube: {
    name: "정육면체", sides: 4, phase: Math.PI / 4,
    task: "색으로 구분한 면을 포함하여 면, 모서리, 꼭짓점의 개수를 각각 세어 보세요.",
    explanation: "정사각형인 면 6개, 모서리 12개, 꼭짓점 8개입니다."
  },
  prism: {
    name: "삼각기둥", sides: 3, phase: Math.PI / 2,
    task: "서로 평행한 두 밑면과 나머지 면의 모양을 비교하고 모서리를 세어 보세요.",
    explanation: "서로 평행하고 합동인 삼각형 2개와 직사각형 3개가 면을 이룹니다. 모서리는 9개, 꼭짓점은 6개입니다."
  },
  cylinder: {
    name: "원기둥", sides: 64, revolution: true,
    task: "직사각형을 한 변 둘레로 돌리면 생기는 입체입니다. 단면을 표시해 두 높이에서 원의 크기를 비교해 보세요.",
    explanation: "두 밑면은 합동인 원이고 옆면은 곡면입니다. 회전축에 수직인 단면의 반지름은 높이와 관계없이 같습니다."
  },
  cone: {
    name: "원뿔", sides: 64, revolution: true, pointed: true,
    task: "직각삼각형을 직각을 끼는 한 변 둘레로 돌리면 생기는 입체입니다. 단면을 표시하고 어느 원이 꼭짓점에 더 가까운지 살펴보세요.",
    explanation: "밑면은 원이고 옆면은 곡면입니다. 회전축에 수직인 단면은 꼭짓점에 가까울수록 반지름이 작아집니다."
  }
};

const canvas = document.querySelector("#model");
const context = canvas.getContext("2d");
const angle = document.querySelector("#angle");
const slice = document.querySelector("#slice");
const solidButtons = document.querySelectorAll("[data-solid]");
let solid = solids.cube;

function drawModel() {
  const azimuth = Number(angle.value) * Math.PI / 180;
  const scale = 100;
  const halfHeight = solid === solids.cube ? Math.SQRT1_2 : 0.87;

  function project([x, y, z]) {
    const front = x * Math.sin(azimuth) + z * Math.cos(azimuth);
    return [
      canvas.width / 2 + scale * (x * Math.cos(azimuth) - z * Math.sin(azimuth)),
      canvas.height / 2 - scale * (0.93 * y - 0.37 * front),
      0.93 * front + 0.37 * y
    ];
  }

  function ring(y, radius) {
    return Array.from({ length: solid.sides }, (_, index) => {
      const step = 2 * Math.PI * index / solid.sides + (solid.phase || 0);
      return project([radius * Math.cos(step), y, radius * Math.sin(step)]);
    });
  }

  function trace(points, close = true) {
    context.beginPath();
    points.forEach(([x, y], index) => {
      if (index === 0) context.moveTo(x, y);
      else context.lineTo(x, y);
    });
    if (close) context.closePath();
  }

  context.clearRect(0, 0, canvas.width, canvas.height);
  const bottom = ring(-halfHeight, 1);
  const top = ring(halfHeight, solid.pointed ? 0 : 1);
  const faces = [{ points: bottom, color: "#c6c6c6" }];
  if (!solid.pointed) faces.push({ points: top, color: "#f6f6f6" });

  bottom.forEach((point, index) => {
    const next = (index + 1) % bottom.length;
    const points = [point, bottom[next], top[next]];
    if (!solid.pointed) points.push(top[index]);
    const shade = solid.revolution ? 186 + Math.round(33 * Math.cos(index * 2 * Math.PI / solid.sides + azimuth)) : 185 + index * 14;
    faces.push({ points, color: "rgb(" + [shade, shade, shade].join(",") + ")" });
  });

  faces.forEach(face => {
    face.depth = face.points.reduce((total, point) => total + point[2], 0) / face.points.length;
  });
  faces.sort((first, second) => first.depth - second.depth);
  faces.forEach(face => {
    trace(face.points);
    context.fillStyle = face.color;
    context.fill();
    context.lineWidth = solid.revolution ? 1 : 2;
    context.strokeStyle = solid.revolution ? face.color : "#222";
    context.stroke();
  });

  if (solid.revolution) {
    const axis = [project([0, -1.23, 0]), project([0, 1.23, 0])];
    context.setLineDash([7, 5]);
    trace(axis, false);
    context.strokeStyle = "#222";
    context.lineWidth = 2;
    context.stroke();
    context.setLineDash([]);
    context.font = "16px sans-serif";
    context.fillStyle = "#222";
    context.fillText("회전축", axis[1][0] + 12, axis[1][1]);
    if (slice.checked) {
      [0.30, 0.70].forEach(fraction => {
        trace(ring(halfHeight * (2 * fraction - 1), solid.pointed ? 1 - fraction : 1));
        context.strokeStyle = "#00599e";
        context.lineWidth = 3;
        context.stroke();
      });
    }
  }

  document.querySelector("#degrees").textContent = angle.value + "°";
}

solidButtons.forEach(button => {
  button.addEventListener("click", () => {
    solid = solids[button.dataset.solid];
    solidButtons.forEach(item => item.setAttribute("aria-pressed", item === button));
    document.querySelector("#family").textContent = solid.revolution ? "회전체" : "다면체";
    document.querySelector("#solid-name").textContent = solid.name;
    document.querySelector("#task").textContent = solid.task;
    document.querySelector("#explanation").textContent = solid.explanation;
    document.querySelector("#reveal").open = false;
    document.querySelector("#section-option").hidden = !solid.revolution;
    canvas.setAttribute("aria-label", solid.name + " 입체 모형");
    drawModel();
  });
});
angle.addEventListener("input", drawModel);
slice.addEventListener("change", drawModel);
drawModel();

const questions = [
  {
    prompt: "삼각기둥의 면과 모서리 개수로 옳은 것은?",
    options: ["면 5개, 모서리 9개", "면 5개, 모서리 6개", "면 6개, 모서리 9개"],
    answer: 0, explanation: "삼각형 2개와 직사각형 3개가 면입니다. 두 삼각형의 변 6개와 밑면을 잇는 모서리 3개를 더하면 9개입니다."
  },
  {
    prompt: "원기둥이 다면체에 속하지 않는 이유는?",
    options: ["밑면끼리 평행하기 때문에", "옆면이 곡면이기 때문에", "밑면이 두 개이기 때문에"],
    answer: 1, explanation: "다면체는 다각형인 면으로만 둘러싸여야 합니다. 원기둥의 옆면은 곡면이고 밑면은 원입니다."
  },
  {
    prompt: "직각삼각형을 직각을 끼는 한 변 둘레로 한 바퀴 돌리면 어떤 입체가 생길까요?",
    options: ["삼각기둥", "원기둥", "원뿔"],
    answer: 2, explanation: "축에 수직인 변이 돌면서 원인 밑면을 만들고, 빗변이 돌면서 원뿔의 옆면을 만듭니다."
  },
  {
    prompt: "원뿔을 회전축에 수직으로 자릅니다. 자르는 위치가 꼭짓점에 가까워지면 원인 단면은 어떻게 변할까요?",
    options: ["반지름이 작아진다.", "반지름이 커진다.", "반지름이 그대로다."],
    answer: 0, explanation: "같은 원뿔에서 꼭짓점에 가까울수록 회전축에서 옆면까지의 거리가 짧아집니다."
  },
  {
    prompt: "원기둥과 원뿔을 각각 회전축에 수직으로 자릅니다. 내부의 서로 다른 두 높이에서 단면이 합동인 입체는?",
    options: ["원기둥과 원뿔 모두", "원기둥만", "원뿔만"],
    answer: 1, explanation: "원기둥은 높이가 달라도 단면의 반지름이 같습니다. 원뿔은 높이에 따라 반지름이 달라집니다."
  }
];

const form = document.querySelector("#quiz-form");
const score = document.querySelector("#score");
const feedback = questions.map((question, index) => {
  const field = document.createElement("fieldset");
  const legend = document.createElement("legend");
  legend.textContent = (index + 1) + ". " + question.prompt;
  field.append(legend);
  question.options.forEach((option, optionIndex) => {
    const label = document.createElement("label");
    const input = document.createElement("input");
    input.type = "radio";
    input.name = "question-" + index;
    input.value = optionIndex;
    label.append(input, option);
    field.append(label);
  });
  const result = document.createElement("p");
  result.className = "feedback";
  result.hidden = true;
  field.append(result);
  document.querySelector("#questions").append(field);
  return result;
});

function clearResults() {
  score.textContent = "";
  feedback.forEach(result => {
    result.hidden = true;
    result.textContent = "";
  });
}

form.addEventListener("change", clearResults);
form.addEventListener("reset", clearResults);
form.addEventListener("submit", event => {
  event.preventDefault();
  const answers = new FormData(form);
  const missing = questions.findIndex((_, index) => !answers.has("question-" + index));
  if (missing !== -1) {
    form.querySelector('[name="question-' + missing + '"]').focus();
    score.textContent = (missing + 1) + "번 문항의 답을 선택해 주세요.";
    return;
  }

  let correct = 0;
  questions.forEach((question, index) => {
    const isCorrect = Number(answers.get("question-" + index)) === question.answer;
    if (isCorrect) correct++;
    feedback[index].textContent = (isCorrect ? "정답. " : "오답. 정답은 ‘" + question.options[question.answer] + "’입니다. ") + question.explanation;
    feedback[index].hidden = false;
  });
  score.textContent = questions.length + "문항 중 " + correct + "문항 정답입니다.";
});
