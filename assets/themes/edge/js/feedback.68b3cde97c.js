jQuery(document).ready(function ($) {
    var add_form = $('#feedback');
    var upload_file = $('.upload-file');
    var user_name = $('#name').closest('.form-row');
    var user_email = $('#email').closest('.form-row');
    var user_message = $('#message').closest('.form-row');

    $('#feedback input, #feedback textarea').on('blur', function () {
        $('#feedback input, #feedback textarea').removeClass('error');
        $('.message-success').remove();
        $('.message-error').remove();
    });

    $('input#name').change(function() {
        if ($('input#name').val() === '') {
            add_form.submit();
        } else {
            user_name.removeClass('has-error');
        }
    });

    $('input#email').change(function() {
        if (false === isEmail($('input#email').val())) {
            add_form.submit();
            $(':input[type="submit"]').prop('disabled', true);
        } else {
            user_email.removeClass('has-error');
            $(':input[type="submit"]').prop('disabled', false);
        }
    });

    $('textarea#message').change(function() {
        if ($('textarea#message').val() === '') {
            add_form.submit();
        } else {
            user_message.removeClass('has-error');
        }
    });

    var options = {
        url: feedback_object.url,
        data: {
            action: 'feedback_action',
        },
        type: 'POST',
        dataType: 'json',
        success: function (request) {
            if (request.success === true) {
                add_form.after('<div class="message-success">' + request.data.message + '</div>').slideDown();
                $.ajax({
                    url: feedback_object.url,
                    data: {
                        action: 'send_action',
                        name: request.data.name,
                        email: request.data.email,
                        email_message: request.data.email_message,
                        tags: request.data.tags,
                        fileup_nonce: request.data.fileup_nonce,
                        my_file_upload: request.data.my_file_upload
                    },
                    type: 'POST',
                    dataType: 'json',
                    success: function () {
                    }
                });
                $('#feedback')[0].reset();
                $('.file-selected').text('');
                $('label.freeze').removeClass('freeze');
                $('.form-row').removeClass('has-error');
            }

            if (request.success === false) {
                $('.form-row').removeClass('has-error');

                if (request.data.email) {
                    user_email.addClass('has-error');
                    user_email.append('<div class="message-error">' + request.data.email_message + '</div>');
                }

                if (request.data.upload) {
                    upload_file.append('<div class="message-error">' + request.data.upload_message + '</div>');
                }

                if (request.data.extension) {
                    upload_file.append('<div class="message-error">' + request.data.extension_message + '</div>');
                }

                if (request.data.count) {
                    upload_file.append('<div class="message-error">' + request.data.count_message + '</div>');
                }

                switch(request.data) {
                    case 'user_name':
                        user_name.addClass('has-error');
                        break;
                    case 'user_email':
                        user_email.addClass('has-error');
                        break;
                    case 'user_message':
                        user_message.addClass('has-error');
                        break;
                }
            }
        },
    };

    add_form.ajaxForm(options);

    function isEmail(email) {
        var regex = /^([a-zA-Z0-9_.+-])+\@(([a-zA-Z0-9-])+\.)+([a-zA-Z0-9]{2,4})+$/;
        return regex.test(email);
    }
});