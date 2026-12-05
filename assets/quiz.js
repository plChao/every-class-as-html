/* ============================================================
   隨堂練習：4 選 1 選擇題、配對題
   選錯不公布答案，可以繼續作答
   ============================================================ */

(() => {
  /* ---------- 選擇題 ---------- */
  document.querySelectorAll(".quiz-mc").forEach((quiz) => {
    const answer = Number(quiz.dataset.answer);
    const options = Array.from(quiz.querySelectorAll(".quiz-opt"));
    const verdict = quiz.querySelector(".verdict");

    options.forEach((btn, i) => {
      btn.addEventListener("click", () => {
        if (quiz.classList.contains("done") || btn.classList.contains("wrong")) return;
        quiz.classList.add("tried");
        if (i === answer) {
          btn.classList.add("correct");
          quiz.classList.add("done");
          verdict.textContent = "答對了！";
          verdict.classList.remove("no");
        } else {
          btn.classList.add("wrong");
          verdict.textContent = "再想想，可以再選一次";
          verdict.classList.add("no");
        }
      });
    });

    quiz.querySelector(".quiz-reset").addEventListener("click", () => {
      quiz.classList.remove("done", "tried");
      options.forEach((o) => o.classList.remove("correct", "wrong"));
    });
  });

  /* ---------- 配對題 ---------- */
  document.querySelectorAll(".quiz-match").forEach((quiz) => {
    const lefts = Array.from(quiz.querySelectorAll(".match-left"));
    const chips = Array.from(quiz.querySelectorAll(".match-chip"));
    const verdict = quiz.querySelector(".verdict");
    let active = null;

    const isLocked = (l) => l.classList.contains("correct");

    const setActive = (el) => {
      lefts.forEach((l) => l.classList.toggle("active", l === el));
      active = el;
    };

    const clearPick = (l) => {
      delete l.dataset.pick;
      l.classList.remove("wrong");
      l.querySelector(".slot").textContent = "？";
    };

    const refreshChips = () => {
      chips.forEach((c) => c.classList.toggle("used", lefts.some((l) => l.dataset.pick === c.dataset.key)));
    };

    lefts.forEach((left) => {
      left.addEventListener("click", () => {
        if (isLocked(left)) return;
        if (left.classList.contains("wrong")) {
          clearPick(left);
          refreshChips();
        }
        setActive(left);
      });
    });

    chips.forEach((chip) => {
      chip.addEventListener("click", () => {
        if (!active) return;
        // 已經答對鎖定的答案不能再拿走
        if (lefts.some((l) => isLocked(l) && l.dataset.pick === chip.dataset.key)) return;
        lefts.forEach((l) => {
          if (l.dataset.pick === chip.dataset.key) clearPick(l);
        });
        active.classList.remove("wrong");
        active.dataset.pick = chip.dataset.key;
        active.querySelector(".slot").textContent = chip.textContent;
        refreshChips();
        setActive(lefts.find((l) => !l.dataset.pick) || null);
      });
    });

    quiz.querySelector(".quiz-check").addEventListener("click", () => {
      setActive(null);
      lefts.forEach((l) => {
        if (!l.dataset.pick) return;
        l.classList.add(l.dataset.pick === l.dataset.answer ? "correct" : "wrong");
      });
      const intRight = lefts.filter(isLocked).length;
      if (intRight === lefts.length) {
        verdict.textContent = "全部答對！";
        verdict.classList.remove("no");
      } else {
        verdict.textContent = `答對 ${intRight} 題，點紅色的題目再配一次`;
        verdict.classList.add("no");
      }
    });

    quiz.querySelector(".quiz-reset").addEventListener("click", () => {
      lefts.forEach((l) => {
        clearPick(l);
        l.classList.remove("correct");
      });
      verdict.textContent = "";
      refreshChips();
      setActive(lefts[0]);
    });

    setActive(lefts[0]);
  });
})();
