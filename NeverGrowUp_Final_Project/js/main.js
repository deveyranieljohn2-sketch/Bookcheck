/* BookCheck - Never grow up
   JavaScript / jQuery features:
   1. Catalog search + status filter (catalog.html)
   2. Form validation + confirmation modal (contact.html and book detail pages)
*/

$(function () {

  /* ---------- Feature 1: catalog search and status filter ---------- */
  var $grid = $('#catalog-grid');

  if ($grid.length) {
    var $items = $grid.find('.catalog-item');
    var $search = $('#search');
    var $count = $('#result-count');
    var $none = $('#no-results');
    var status = 'all';

    function updateCatalog() {
      var query = $.trim($search.val()).toLowerCase();
      var shown = 0;

      $items.each(function () {
        var $item = $(this);
        var text = $item.find('h3, .author').text().toLowerCase();
        var statusOk = (status === 'all') || ($item.data('status') === status);
        var searchOk = text.indexOf(query) !== -1;
        var visible = statusOk && searchOk;

        $item.toggleClass('d-none', !visible);
        if (visible) { shown++; }
      });

      $count.text('Showing ' + shown + ' of ' + $items.length + ' books');
      $none.toggleClass('d-none', shown !== 0);
    }

    $search.on('input', updateCatalog);

    $('.status-btn').on('click', function () {
      status = $(this).data('filter');
      $('.status-btn').removeClass('active').attr('aria-pressed', 'false');
      $(this).addClass('active').attr('aria-pressed', 'true');
      updateCatalog();
    });

    updateCatalog();
  }


  /* ---------- Feature 2: form validation + confirmation modal ---------- */
  var $form = $('form.needs-validation');
  var modalEl = document.getElementById('confirmModal');

  if ($form.length && modalEl) {
    var confirmModal = new bootstrap.Modal(modalEl);

    // Collect the answers so the user can review them in the modal
    function fillSummary() {
      var $list = $('#confirm-details').empty();

      function addRow(label, value) {
        $list.append($('<dt class="col-sm-4">').text(label));
        $list.append($('<dd class="col-sm-8">').text(value));
      }

      $form.find('.form-control, .form-select').each(function () {
        var value = $.trim($(this).val());
        if (value === '') { return; }               // skip empty optional fields
        var label = $form.find('label[for="' + this.id + '"]').text();
        addRow(label, value);
      });

      var $role = $form.find('input[name="role"]:checked');
      if ($role.length) {
        addRow($form.find('legend').text(), $.trim($role.next('label').text()));
      }
    }

    $form.on('submit', function (event) {
      event.preventDefault();                       // never send before checking

      if (!this.checkValidity()) {
        event.stopPropagation();
        $form.addClass('was-validated');            // Bootstrap shows the red/green states
        $form.find('.form-alert').removeClass('d-none');
        $form.find(':invalid').first().trigger('focus');
        return;
      }

      $form.find('.form-alert').addClass('d-none');
      fillSummary();
      confirmModal.show();
    });

    // User confirmed in the modal: now really send the form
    $('#confirm-send').on('click', function () {
      $form[0].submit();
    });

    // Hide the error message as soon as everything becomes valid
    $form.on('input change', function () {
      if (this.checkValidity()) {
        $form.find('.form-alert').addClass('d-none');
      }
    });
  }

});
