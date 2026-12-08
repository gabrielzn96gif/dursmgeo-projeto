const form = document.querySelector('#depoimento');
const neighborhood = document.querySelector('#bairro');
const testimony = document.querySelector('#relato');
const statusMessage = document.querySelector('#estado-formulario');
const saveButton = form.querySelector('[type="submit"]');

testimony.addEventListener('input', () => testimony.setCustomValidity(''));
form.addEventListener('input', () => { statusMessage.textContent = ''; });

form.addEventListener('submit', (event) => {
  event.preventDefault();

  const report = testimony.value.trim();
  if (!report) {
    testimony.setCustomValidity('Escreva seu relato para baixar o rascunho.');
    testimony.reportValidity();
    return;
  }

  const district = neighborhood.value.trim();
  const lines = ['Rascunho de depoimento | Natal em Foco', ''];
  if (district) lines.push(`Bairro: ${district}`, '');
  lines.push(report);

  const file = new Blob([lines.join('\n') + '\n'], { type: 'text/plain;charset=utf-8' });
  const downloadUrl = URL.createObjectURL(file);
  const link = document.createElement('a');
  link.href = downloadUrl;
  link.download = 'depoimento-natal-em-foco.txt';
  document.body.append(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(downloadUrl), 10_000);
  statusMessage.textContent = 'O download do rascunho foi solicitado ao navegador.';
});

saveButton.disabled = false;
