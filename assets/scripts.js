window.onload = () => {
  const content = document.getElementById("exibir");
  const clear = () => (content.innerHTML = "");
  const erro = () => (content.innerHTML = "Error");

  // Desligar calculadora
  function powerOff() {
    const powerOff = document.getElementById("powerOff");

    powerOff.onclick = () => {
      content.style.display = "none";
      clear();
    };
  }
  powerOff();

  //Ligar calculadora ou limpar o conteúdo
  function powerOn_clear() {
    const powerOn = document.getElementById("on-c");

    powerOn.onclick = () => {
      content.style.display = "block";

      if (content.innerHTML) {
        clear();
        content.style.fontSize = "inherit";
        content.style.overflowWrap = "normal";
      }
    };
  }
  powerOn_clear();

  //Exibir os números clicados
  function displayContent() {
    const buttons = document.querySelectorAll(".number, .operator");

    buttons.forEach((btn) => {
      btn.onclick = () => {
        // começar de novo ao digitar sobre um erro
        if (content.innerHTML === "Error") clear();
        content.innerHTML += btn.innerHTML;
      };
    });
  }
  displayContent();

  // Apagar caractere
  function backspace() {
    const backspace = document.getElementById("backspace");

    backspace.onclick = () => {
      let conteudo = content.innerHTML;
      // "Error" é apagado de uma vez
      content.innerHTML =
        conteudo === "Error" ? "" : conteudo.substring(conteudo.length - 1, 0);
    };
  }
  backspace();

  // Avaliar expressão, tratando a porcentagem. Retorna null se o % for inválido
  function avaliar(expressao) {
    // remove zeros à esquerda: o eval leria 010 como octal (8)
    const conteudo = expressao.replace(/(^|[^\d.])0+(?=\d)/g, "$1");

    if (!conteudo.includes("%")) return eval(conteudo);

    const numero = "-?(?:\\d+(?:\\.\\d+)?|\\.\\d+)";

    // apenas o valor: 50% = 0.5
    const simples = conteudo.match(new RegExp(`^(${numero})%$`));
    if (simples) return simples[1] / 100;

    // valor, operador e porcentagem no final: 200+10%
    const composta = conteudo.match(
      new RegExp(`^([^%]*[\\d.])\\s*([-+*/])\\s*(${numero})%$`)
    );
    if (!composta) return null;

    const [, base, operador, taxa] = composta;

    // soma e subtração: a porcentagem é calculada sobre o valor anterior
    if (operador === "+" || operador === "-") {
      const valor = eval(base);
      return eval(`${valor}${operador} (${valor * taxa / 100})`);
    }

    // multiplicação e divisão: a porcentagem vale taxa / 100
    // (dividir por 100 só no final evita resíduos como 3.5000000000000004)
    return operador === "*"
      ? eval(`${base}*(${taxa})/100`)
      : eval(`${base}*100/(${taxa})`);
  }

  // Remover resíduos das casas decimais (0.1 + 0.2 = 0.30000000000000004)
  const arredondar = (valor) =>
    Number.isInteger(valor) ? valor : Number(valor.toPrecision(15));

  // Avaliar o visor. Retorna null se a conta for incompleta ou inválida
  function resolver(conteudo) {
    // "//" seria lido pelo eval como comentário
    if (conteudo.includes("//")) return null;

    try {
      const valor = avaliar(conteudo);
      // só aceita números: eval("Error"), por exemplo, devolve uma função
      // Number.isFinite também recusa a divisão por zero
      return Number.isFinite(valor) ? arredondar(valor) : null;
    } catch (e) {
      return null;
    }
  }

  // Calcular conteúdo
  function calc() {
    const resultado = document.getElementById("result-btn");

    resultado.onclick = () => {
      if (!content.innerHTML) return;

      const valor = resolver(content.innerHTML);

      if (valor === null) {
        erro();
      } else {
        content.innerHTML = valor;
      }
    };
  }
  calc();

  // Calcular raiz quadrada
  function squareRoot() {
    const sqrtBtn = document.getElementById("raizQuadrada");

    sqrtBtn.onclick = () => {
      if (!content.innerHTML) return;

      // resolve a conta antes de tirar a raiz
      const valor = resolver(content.innerHTML);

      if (valor === null || valor < 0) {
        erro();
      } else {
        content.innerHTML = arredondar(Math.sqrt(valor));
      }
    };
  }
  squareRoot();

  // Memória (M+, M-, MRC)
  function memory() {
    let memoria = 0;
    let ultimoFoiMrc = false;
    const ligada = () => content.style.display === "block";

    // somar (sinal = 1) ou subtrair (sinal = -1) o valor do visor na memória
    function acumular(sinal) {
      if (!ligada() || !content.innerHTML) return;

      const valor = resolver(content.innerHTML);

      if (valor !== null) {
        memoria = arredondar(memoria + sinal * valor);
        content.innerHTML = valor;
      } else {
        erro();
      }
    }

    document.getElementById("m-add").onclick = () => acumular(1);
    document.getElementById("m-remove").onclick = () => acumular(-1);

    // primeiro clique recupera a memória, o segundo seguido limpa
    const mrc = document.getElementById("mrc");
    mrc.onclick = () => {
      if (!ligada()) return;

      if (ultimoFoiMrc) {
        memoria = 0;
      } else if (/[-+*/]$/.test(content.innerHTML)) {
        // o espaço evita "--" quando a memória é negativa
        content.innerHTML += memoria < 0 ? ` ${memoria}` : memoria;
      } else {
        content.innerHTML = memoria;
      }
      ultimoFoiMrc = !ultimoFoiMrc;
    };

    // qualquer outro botão interrompe a sequência do MRC
    document.querySelector(".keyboard").addEventListener("click", (event) => {
      if (event.target !== mrc) ultimoFoiMrc = false;
    });
  }
  memory();
};
